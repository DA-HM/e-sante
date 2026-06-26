'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { getApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Search,
  Plus,
  Filter,
  Eye,
  Edit,
  FileText,
  Calendar,
  Phone,
  Mail,
  User,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Donnees de secours affichees uniquement si l'API est indisponible.
const fallbackPatients = [
  {
    id: '1',
    firstName: 'Aminata',
    lastName: 'Diallo',
    dateOfBirth: '1985-03-15',
    gender: 'FEMALE',
    phone: '+227 20 30 40 50',
    email: 'aminata.diallo@email.com',
    bloodType: 'O_POSITIVE',
    lastVisit: '2024-01-15',
    status: 'active',
    allergies: ['Arachides', 'Pénicilline'],
    chronicDiseases: ['Hypertension'],
  },
  {
    id: '2',
    firstName: 'Ibrahim',
    lastName: 'Mahamane',
    dateOfBirth: '1992-07-22',
    gender: 'MALE',
    phone: '+227 20 31 42 53',
    email: 'ibrahim.m@email.com',
    bloodType: 'A_POSITIVE',
    lastVisit: '2024-01-18',
    status: 'active',
    allergies: [],
    chronicDiseases: ['Diabète Type 2'],
  },
  {
    id: '3',
    firstName: 'Fatima',
    lastName: 'Souley',
    dateOfBirth: '1978-11-08',
    gender: 'FEMALE',
    phone: '+227 20 32 44 55',
    email: 'fatima.souley@email.com',
    bloodType: 'B_POSITIVE',
    lastVisit: '2024-01-10',
    status: 'inactive',
    allergies: ['Pollen'],
    chronicDiseases: ['Asthme'],
  },
  {
    id: '4',
    firstName: 'Moussa',
    lastName: 'Saidou',
    dateOfBirth: '1965-05-30',
    gender: 'MALE',
    phone: '+227 20 33 45 66',
    email: 'moussa.saidou@email.com',
    bloodType: 'AB_POSITIVE',
    lastVisit: '2024-01-20',
    status: 'active',
    allergies: [],
    chronicDiseases: [],
  },
  {
    id: '5',
    firstName: 'Aïcha',
    lastName: 'Konaté',
    dateOfBirth: '1990-09-12',
    gender: 'FEMALE',
    phone: '+227 20 34 56 77',
    email: 'aicha.konate@email.com',
    bloodType: 'O_NEGATIVE',
    lastVisit: '2024-01-05',
    status: 'active',
    allergies: ['Lactose'],
    chronicDiseases: ['Migraine'],
  },
];

export default function PatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState(fallbackPatients);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    let cancelled = false;

    async function loadPatients() {
      try {
        setLoading(true);
        setError(null);
        const response: any = await getApi().getPatients(1, 100);
        const source = response?.data?.items
          || response?.data?.data
          || response?.data
          || response?.items
          || response?.patients
          || [];

        if (!cancelled && Array.isArray(source)) {
          setPatients(source.map((patient: any) => ({
            id: String(patient.id),
            firstName: patient.firstName || patient.first_name || '',
            lastName: patient.lastName || patient.last_name || '',
            dateOfBirth: patient.dateOfBirth || patient.date_of_birth || patient.birthDate || '',
            gender: patient.gender || 'OTHER',
            phone: patient.phone || patient.phoneNumber || '',
            email: patient.email,
            bloodType: patient.bloodType || patient.blood_type || 'UNKNOWN',
            lastVisit: patient.lastVisit || patient.last_visit || patient.updatedAt || patient.createdAt || '',
            status: patient.status || (patient.isActive === false ? 'inactive' : 'active'),
            allergies: Array.isArray(patient.allergies) ? patient.allergies : [],
            chronicDiseases: Array.isArray(patient.chronicDiseases) ? patient.chronicDiseases : [],
          })));
        }
      } catch (err) {
        if (!cancelled) {
          setPatients(fallbackPatients);
          setError("Impossible de charger les patients depuis l'API. Donnees de demonstration affichees.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPatients();

    return () => {
      cancelled = true;
    };
  }, []);

  const patientsPerPage = 10;
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone?.includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || patient.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);
  const startIndex = (currentPage - 1) * patientsPerPage;
  const endIndex = startIndex + patientsPerPage;
  const currentPatients = filteredPatients.slice(startIndex, endIndex);

  const calculateAge = (dateOfBirth: string) => {
    const birth = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getBloodTypeLabel = (bloodType: string) => {
    const types: { [key: string]: string } = {
      'A_POSITIVE': 'A+',
      'A_NEGATIVE': 'A-',
      'B_POSITIVE': 'B+',
      'B_NEGATIVE': 'B-',
      'O_POSITIVE': 'O+',
      'O_NEGATIVE': 'O-',
      'AB_POSITIVE': 'AB+',
      'AB_NEGATIVE': 'AB-',
    };
    return types[bloodType] || bloodType;
  };

  const getGenderLabel = (gender: string) => {
    const genders: { [key: string]: string } = {
      'MALE': 'Homme',
      'FEMALE': 'Femme',
      'OTHER': 'Autre',
    };
    return genders[gender] || gender;
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatients(prev => 
      prev.includes(patientId)
        ? prev.filter(id => id !== patientId)
        : [...prev, patientId]
    );
  };

  const handleSelectAll = () => {
    if (selectedPatients.length === currentPatients.length) {
      setSelectedPatients([]);
    } else {
      setSelectedPatients(currentPatients.map(p => p.id));
    }
  };

  const getStatusBadge = (status: string) => {
    return status === 'active' ? (
      <Badge variant="success">Actif</Badge>
    ) : (
      <Badge variant="secondary">Inactif</Badge>
    );
  };

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-600 mt-1">
            Gestion des dossiers patients
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <a href="/dashboard/patients/export">
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </a>
          </Button>
          <Button asChild>
            <a href="/dashboard/patients/new">
              <Plus className="h-4 w-4 mr-2" />
              Nouveau patient
            </a>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">
              +{patients.filter(p => p.status === 'active').length} actifs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nouveaux ce mois</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              +20% par rapport au mois dernier
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rendez-vous aujourd'hui</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">
              3 confirmés, 5 en attente
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertes allergies</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              Patients avec allergies sévères
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtres et recherche */}
      {error && (
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardContent className="p-4 text-sm text-yellow-900">
            {error}
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, email, téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('all')}
              >
                Tous
              </Button>
              <Button
                variant={filterStatus === 'active' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('active')}
              >
                Actifs
              </Button>
              <Button
                variant={filterStatus === 'inactive' ? 'default' : 'outline'}
                onClick={() => setFilterStatus('inactive')}
              >
                Inactifs
              </Button>
            </div>

            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filtres avancés
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Actions groupées */}
      {selectedPatients.length > 0 && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-800">
                {selectedPatients.length} patient{selectedPatients.length > 1 ? 's' : ''} sélectionné{selectedPatients.length > 1 ? 's' : ''}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Planifier RDV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tableau des patients */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des patients</CardTitle>
          <CardDescription>
            {loading
              ? 'Chargement des patients...'
              : `${filteredPatients.length} patient${filteredPatients.length > 1 ? 's' : ''} trouve${filteredPatients.length > 1 ? 's' : ''}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <input
                      type="checkbox"
                      checked={selectedPatients.length === currentPatients.length}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300"
                    />
                  </TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Informations médicales</TableHead>
                  <TableHead>Dernière visite</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="w-12">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentPatients.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-gray-50">
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedPatients.includes(patient.id)}
                        onChange={() => handleSelectPatient(patient.id)}
                        className="rounded border-gray-300"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-medium">
                          {patient.firstName[0]}{patient.lastName[0]}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {patient.firstName} {patient.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {getGenderLabel(patient.gender)} • {calculateAge(patient.dateOfBirth)} ans
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-900">
                          <Phone className="h-3 w-3 mr-1 text-gray-400" />
                          {patient.phone}
                        </div>
                        {patient.email && (
                          <div className="flex items-center text-sm text-gray-500">
                            <Mail className="h-3 w-3 mr-1 text-gray-400" />
                            {patient.email}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">
                          <span className="font-medium">Groupe:</span> {getBloodTypeLabel(patient.bloodType)}
                        </div>
                        {patient.allergies.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {patient.allergies.slice(0, 2).map((allergy, index) => (
                              <Badge key={index} variant="destructive" className="text-xs">
                                {allergy}
                              </Badge>
                            ))}
                            {patient.allergies.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{patient.allergies.length - 2}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-900">
                        {formatDate(patient.lastVisit)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(patient.status)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <a href={`/dashboard/patients/${patient.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Voir dossier
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <a href={`/dashboard/patients/${patient.id}/edit`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Modifier
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <a href={`/dashboard/appointments/new?patient=${patient.id}`}>
                              <Calendar className="h-4 w-4 mr-2" />
                              Prendre RDV
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <a href={`/dashboard/prescriptions/new?patient=${patient.id}`}>
                              <FileText className="h-4 w-4 mr-2" />
                              Prescription
                            </a>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-2 py-4">
            <div className="text-sm text-gray-700">
              Affichage de {startIndex + 1} à {Math.min(endIndex, filteredPatients.length)} sur{' '}
              {filteredPatients.length} patients
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </Button>
              <div className="flex items-center space-x-1">
                <span className="text-sm text-gray-700">
                  Page {currentPage} sur {totalPages}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
