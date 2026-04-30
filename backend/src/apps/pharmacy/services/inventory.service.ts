import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between, LessThan, MoreThan } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

import { 
  Inventory, 
  StockMovement, 
  StockMovementType, 
  StockStatus,
  Medication 
} from '../../../libs/database/entities';
import { CreateInventoryDto } from '../dto/create-inventory.dto';
import { UpdateInventoryDto } from '../dto/update-inventory.dto';
import { StockMovementDto } from '../dto/stock-movement.dto';

/**
 * Service de gestion des stocks de médicaments
 * 
 * Ce service gère toutes les opérations liées aux stocks :
 * - Ajout et mise à jour des articles en stock
 * - Mouvements de stock (entrées/sorties)
 * - Alertes de stock faible et péremption
 * - Rapports et statistiques
 */
@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
    @InjectRepository(StockMovement)
    private readonly stockMovementRepository: Repository<StockMovement>,
    @InjectRepository(Medication)
    private readonly medicationRepository: Repository<Medication>,
    private readonly dataSource: DataSource,
    @InjectQueue('inventory-updates')
    private readonly inventoryUpdatesQueue: Queue,
    @InjectQueue('pharmacy-alerts')
    private readonly pharmacyAlertsQueue: Queue,
  ) {}

  /**
   * Crée un nouvel article en stock
   * @param createInventoryDto Données de création
   * @param pharmacyId ID de la pharmacie
   * @param userId ID de l'utilisateur créateur
   * @returns L'inventory créé
   */
  async create(
    createInventoryDto: CreateInventoryDto,
    pharmacyId: string,
    userId: string
  ): Promise<Inventory> {
    this.logger.log(`Création d'un nouvel article en stock pour la pharmacie ${pharmacyId}`);

    // Vérifier si le médicament existe
    const medication = await this.medicationRepository.findOne({
      where: { id: createInventoryDto.medicationId, active: true },
    });

    if (!medication) {
      throw new NotFoundException('Médicament non trouvé ou inactif');
    }

    // Vérifier si l'article existe déjà pour cette pharmacie
    const existingInventory = await this.inventoryRepository.findOne({
      where: {
        pharmacyId,
        medicationId: createInventoryDto.medicationId,
        batchNumber: createInventoryDto.batchNumber,
      },
    });

    if (existingInventory) {
      throw new BadRequestException('Cet article existe déjà en stock pour cette pharmacie');
    }

    // Créer l'inventory avec une transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const inventory = this.inventoryRepository.create({
        ...createInventoryDto,
        pharmacyId,
        status: StockStatus.IN_STOCK,
      });

      // Mettre à jour le statut en fonction du stock
      inventory.updateStatus();

      const savedInventory = await queryRunner.manager.save(inventory);

      // Créer le mouvement de stock initial
      if (createInventoryDto.currentStock > 0) {
        const movement = this.stockMovementRepository.create({
          inventoryId: savedInventory.id,
          type: StockMovementType.IN,
          quantity: createInventoryDto.currentStock,
          stockBefore: 0,
          stockAfter: createInventoryDto.currentStock,
          reason: 'Initialisation du stock',
          reference: `INIT-${Date.now()}`,
          userId,
        });

        await queryRunner.manager.save(movement);
      }

      await queryRunner.commitTransaction();

      // Ajouter une tâche pour vérifier les alertes
      await this.inventoryUpdatesQueue.add('check-alerts', {
        inventoryId: savedInventory.id,
      });

      this.logger.log(`Article en stock créé avec succès: ${savedInventory.id}`);
      return savedInventory;

    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('Erreur lors de la création de l\'inventory:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Met à jour un article en stock
   * @param id ID de l'inventory
   * @param updateInventoryDto Données de mise à jour
   * @param userId ID de l'utilisateur modificateur
   * @returns L'inventory mis à jour
   */
  async update(
    id: string,
    updateInventoryDto: UpdateInventoryDto,
    userId: string
  ): Promise<Inventory> {
    this.logger.log(`Mise à jour de l'inventory ${id}`);

    const inventory = await this.inventoryRepository.findOne({
      where: { id },
      relations: ['medication'],
    });

    if (!inventory) {
      throw new NotFoundException('Article en stock non trouvé');
    }

    const oldStock = inventory.currentStock;
    const oldStatus = inventory.status;

    // Mettre à jour les propriétés
    Object.assign(inventory, updateInventoryDto);

    // Mettre à jour le statut en fonction du nouveau stock
    inventory.updateStatus();

    const updatedInventory = await this.inventoryRepository.save(inventory);

    // Créer un mouvement d'ajustement si le stock a changé
    if (updateInventoryDto.currentStock !== undefined && oldStock !== updateInventoryDto.currentStock) {
      await this.createStockMovement({
        inventoryId: id,
        type: StockMovementType.ADJUSTMENT,
        quantity: Math.abs(updateInventoryDto.currentStock - oldStock),
        stockBefore: oldStock,
        stockAfter: updateInventoryDto.currentStock,
        reason: 'Ajustement de stock manuel',
        userId,
      });

      // Vérifier si le statut a changé pour générer une alerte
      if (oldStatus !== updatedInventory.status) {
        await this.inventoryUpdatesQueue.add('status-change', {
          inventoryId: id,
          oldStatus,
          newStatus: updatedInventory.status,
        });
      }
    }

    this.logger.log(`Inventory ${id} mis à jour avec succès`);
    return updatedInventory;
  }

  /**
   * Effectue un mouvement de stock
   * @param movementDto Données du mouvement
   * @returns Le mouvement créé
   */
  async createStockMovement(movementDto: StockMovementDto): Promise<StockMovement> {
    this.logger.log(`Création d'un mouvement de stock: ${movementDto.type}`);

    const inventory = await this.inventoryRepository.findOne({
      where: { id: movementDto.inventoryId },
      relations: ['pharmacy', 'medication'],
    });

    if (!inventory) {
      throw new NotFoundException('Article en stock non trouvé');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Calculer le nouveau stock
      let newStock: number;
      if (movementDto.type === StockMovementType.OUT || movementDto.type === StockMovementType.EXPIRED) {
        newStock = inventory.currentStock - movementDto.quantity;
        if (newStock < 0) {
          throw new BadRequestException('Stock insuffisant pour cette sortie');
        }
      } else {
        newStock = inventory.currentStock + movementDto.quantity;
      }

      // Créer le mouvement
      const movement = this.stockMovementRepository.create({
        ...movementDto,
        stockBefore: inventory.currentStock,
        stockAfter: newStock,
      });

      const savedMovement = await queryRunner.manager.save(movement);

      // Mettre à jour le stock
      inventory.currentStock = newStock;
      inventory.updateStatus();
      await queryRunner.manager.save(inventory);

      await queryRunner.commitTransaction();

      // Ajouter des tâches asynchrones pour les alertes
      await this.inventoryUpdatesQueue.add('stock-update', {
        inventoryId: inventory.id,
        movementId: savedMovement.id,
        newStock,
      });

      this.logger.log(`Mouvement de stock créé avec succès: ${savedMovement.id}`);
      return savedMovement;

    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('Erreur lors du mouvement de stock:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Récupère tous les articles en stock d'une pharmacie
   * @param pharmacyId ID de la pharmacie
   * @param filters Filtres optionnels
   * @returns Liste des inventaires
   */
  async findByPharmacy(
    pharmacyId: string,
    filters?: {
      status?: StockStatus;
      medicationId?: string;
      lowStock?: boolean;
      nearExpiry?: boolean;
      search?: string;
    }
  ): Promise<Inventory[]> {
    this.logger.log(`Recherche des stocks pour la pharmacie ${pharmacyId}`);

    const queryBuilder = this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.medication', 'medication')
      .leftJoinAndSelect('inventory.movements', 'movements')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId });

    // Appliquer les filtres
    if (filters?.status) {
      queryBuilder.andWhere('inventory.status = :status', { status: filters.status });
    }

    if (filters?.medicationId) {
      queryBuilder.andWhere('inventory.medicationId = :medicationId', { 
        medicationId: filters.medicationId 
      });
    }

    if (filters?.lowStock) {
      queryBuilder.andWhere('inventory.currentStock <= inventory.minStock');
    }

    if (filters?.nearExpiry) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 90); // 90 jours
      queryBuilder.andWhere('inventory.expiryDate <= :expiryDate', { expiryDate });
      queryBuilder.andWhere('inventory.expiryDate > :today', { today: new Date() });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(medication.name ILIKE :search OR medication.genericName ILIKE :search OR medication.codeCIP ILIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    // Trier par statut et nom de médicament
    queryBuilder
      .orderBy('inventory.status', 'ASC')
      .addOrderBy('medication.name', 'ASC');

    const inventories = await queryBuilder.getMany();

    this.logger.log(`Trouvé ${inventories.length} articles en stock`);
    return inventories;
  }

  /**
   * Récupère un article en stock par son ID
   * @param id ID de l'inventory
   * @returns L'inventory trouvé
   */
  async findOne(id: string): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id },
      relations: ['medication', 'pharmacy', 'movements'],
    });

    if (!inventory) {
      throw new NotFoundException('Article en stock non trouvé');
    }

    return inventory;
  }

  /**
   * Supprime un article en stock
   * @param id ID de l'inventory
   * @param userId ID de l'utilisateur supprimant
   */
  async remove(id: string, userId: string): Promise<void> {
    this.logger.log(`Suppression de l'inventory ${id}`);

    const inventory = await this.inventoryRepository.findOne({
      where: { id },
      relations: ['movements'],
    });

    if (!inventory) {
      throw new NotFoundException('Article en stock non trouvé');
    }

    if (inventory.currentStock > 0) {
      throw new BadRequestException('Impossible de supprimer un article avec du stock');
    }

    // Créer un mouvement de suppression
    await this.createStockMovement({
      inventoryId: id,
      type: StockMovementType.ADJUSTMENT,
      quantity: 0,
      stockBefore: inventory.currentStock,
      stockAfter: 0,
      reason: 'Suppression de l\'article',
      userId,
    });

    await this.inventoryRepository.remove(inventory);
    this.logger.log(`Inventory ${id} supprimé avec succès`);
  }

  /**
   * Récupère les statistiques de stock pour une pharmacie
   * @param pharmacyId ID de la pharmacie
   * @returns Statistiques de stock
   */
  async getStockStatistics(pharmacyId: string): Promise<any> {
    this.logger.log(`Génération des statistiques de stock pour la pharmacie ${pharmacyId}`);

    const stats = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoin('inventory.medication', 'medication')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId })
      .select([
        'COUNT(*) as totalItems',
        'SUM(inventory.currentStock) as totalStock',
        'SUM(CASE WHEN inventory.status = :inStock THEN 1 ELSE 0 END) as inStockItems',
        'SUM(CASE WHEN inventory.status = :lowStock THEN 1 ELSE 0 END) as lowStockItems',
        'SUM(CASE WHEN inventory.status = :outOfStock THEN 1 ELSE 0 END) as outOfStockItems',
        'SUM(CASE WHEN inventory.expiryDate <= :expiryDate AND inventory.expiryDate > :today THEN 1 ELSE 0 END) as nearExpiryItems',
        'SUM(CASE WHEN inventory.expiryDate < :today THEN 1 ELSE 0 END) as expiredItems',
      ])
      .setParameters({
        inStock: StockStatus.IN_STOCK,
        lowStock: StockStatus.LOW_STOCK,
        outOfStock: StockStatus.OUT_OF_STOCK,
        expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 jours
        today: new Date(),
      })
      .getRawOne();

    // Valeur totale du stock
    const totalValue = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoin('inventory.medication', 'medication')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId })
      .select('SUM(inventory.currentStock * medication.price)')
      .getRawOne();

    stats.totalValue = totalValue?.sum || 0;

    // Top 10 des médicaments les plus stockés
    const topMedications = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoin('inventory.medication', 'medication')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId })
      .select([
        'medication.name',
        'medication.genericName',
        'SUM(inventory.currentStock) as totalStock',
      ])
      .groupBy('medication.id')
      .orderBy('totalStock', 'DESC')
      .limit(10)
      .getRawMany();

    stats.topMedications = topMedications;

    return stats;
  }

  /**
   * Tâche planifiée pour vérifier les alertes de stock
   * Exécutée toutes les heures
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkStockAlerts(): Promise<void> {
    this.logger.log('Vérification planifiée des alertes de stock');

    // Récupérer tous les articles avec stock faible
    const lowStockItems = await this.inventoryRepository.find({
      where: {
        status: StockStatus.LOW_STOCK,
      },
      relations: ['medication', 'pharmacy'],
    });

    for (const item of lowStockItems) {
      await this.pharmacyAlertsQueue.add('low-stock', {
        pharmacyId: item.pharmacyId,
        medicationId: item.medicationId,
        currentStock: item.currentStock,
        minStock: item.minStock,
        medicationName: item.medication.name,
      });
    }

    // Récupérer les articles proches de péremption
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30); // 30 jours

    const nearExpiryItems = await this.inventoryRepository.find({
      where: {
        expiryDate: LessThan(expiryDate),
        status: StockStatus.IN_STOCK,
      },
      relations: ['medication', 'pharmacy'],
    });

    for (const item of nearExpiryItems) {
      await this.pharmacyAlertsQueue.add('near-expiry', {
        pharmacyId: item.pharmacyId,
        medicationId: item.medicationId,
        expiryDate: item.expiryDate,
        medicationName: item.medication.name,
        batchNumber: item.batchNumber,
      });
    }

    this.logger.log(`Alertes générées: ${lowStockItems.length} stock faible, ${nearExpiryItems.length} péremption proche`);
  }

  /**
   * Tâche planifiée pour mettre à jour les statuts de péremption
   * Exécutée tous les jours à minuit
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async updateExpiryStatuses(): Promise<void> {
    this.logger.log('Mise à jour planifiée des statuts de péremption');

    const today = new Date();

    // Marquer les médicaments périmés
    await this.inventoryRepository
      .createQueryBuilder()
      .update(Inventory)
      .set({ status: StockStatus.EXPIRED })
      .where('expiryDate < :today', { today })
      .andWhere('status != :expired', { expired: StockStatus.EXPIRED })
      .execute();

    // Créer des mouvements de péremption
    const expiredItems = await this.inventoryRepository.find({
      where: {
        expiryDate: LessThan(today),
        status: StockStatus.EXPIRED,
      },
    });

    for (const item of expiredItems) {
      if (item.currentStock > 0) {
        await this.createStockMovement({
          inventoryId: item.id,
          type: StockMovementType.EXPIRED,
          quantity: item.currentStock,
          stockBefore: item.currentStock,
          stockAfter: 0,
          reason: 'Médicament périmé',
          userId: 'system', // Utilisateur système
        });

        // Mettre à jour le stock à zéro
        item.currentStock = 0;
        await this.inventoryRepository.save(item);
      }
    }

    this.logger.log(`${expiredItems.length} médicaments marqués comme périmés`);
  }

  /**
   * Exporte les stocks au format CSV
   * @param pharmacyId ID de la pharmacie
   * @returns Buffer CSV
   */
  async exportStock(pharmacyId: string): Promise<Buffer> {
    this.logger.log(`Exportation des stocks pour la pharmacie ${pharmacyId}`);

    const inventories = await this.findByPharmacy(pharmacyId);

    // Créer le contenu CSV
    const headers = [
      'ID Médicament',
      'Nom',
      'Code CIP',
      'Stock Actuel',
      'Stock Minimum',
      'Stock Maximum',
      'Statut',
      'Numéro de Lot',
      'Date d\'Expiration',
      'Prix Unitaire',
      'Valeur Totale',
    ];

    const rows = inventories.map(item => [
      item.medicationId,
      item.medication?.name || '',
      item.medication?.codeCIP || '',
      item.currentStock,
      item.minStock,
      item.maxStock,
      item.status,
      item.batchNumber || '',
      item.expiryDate?.toISOString().split('T')[0] || '',
      item.purchaseCost || 0,
      (item.currentStock * (item.purchaseCost || 0)).toFixed(2),
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    return Buffer.from(csvContent, 'utf-8');
  }

  /**
   * Recherche les mouvements de stock
   * @param pharmacyId ID de la pharmacie
   * @param filters Filtres de recherche
   * @returns Liste des mouvements
   */
  async findMovements(
    pharmacyId: string,
    filters?: {
      type?: StockMovementType;
      startDate?: Date;
      endDate?: Date;
      medicationId?: string;
      userId?: string;
    }
  ): Promise<StockMovement[]> {
    const queryBuilder = this.stockMovementRepository
      .createQueryBuilder('movement')
      .leftJoinAndSelect('movement.inventory', 'inventory')
      .leftJoinAndSelect('inventory.medication', 'medication')
      .leftJoinAndSelect('movement.user', 'user')
      .where('inventory.pharmacyId = :pharmacyId', { pharmacyId });

    if (filters?.type) {
      queryBuilder.andWhere('movement.type = :type', { type: filters.type });
    }

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.andWhere('movement.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    if (filters?.medicationId) {
      queryBuilder.andWhere('inventory.medicationId = :medicationId', {
        medicationId: filters.medicationId,
      });
    }

    if (filters?.userId) {
      queryBuilder.andWhere('movement.userId = :userId', { userId: filters.userId });
    }

    queryBuilder.orderBy('movement.createdAt', 'DESC');

    return queryBuilder.getMany();
  }
}
