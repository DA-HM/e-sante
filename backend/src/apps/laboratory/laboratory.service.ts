import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class LaboratoryService {
  async getTests() {
    return {
      tests: [
        { id: '1', name: 'NFS', category: 'Hématologie', price: 5000 },
        { id: '2', name: 'Glycémie', category: 'Biochimie', price: 3000 },
        { id: '3', name: 'CRP', category: 'Immunologie', price: 7000 },
      ],
    };
  }

  async createTest(data: any) {
    return {
      id: 'new-test-id',
      ...data,
      createdAt: new Date(),
    };
  }

  async getPatientResults(patientId: string) {
    return {
      patientId,
      results: [
        {
          id: 'res-1',
          testName: 'NFS',
          status: 'completed',
          date: new Date(),
        },
      ],
    };
  }

  async createResult(data: any) {
    return {
      id: 'new-result-id',
      ...data,
      status: 'pending',
      createdAt: new Date(),
    };
  }

  async validateResult(id: string) {
    return {
      id,
      status: 'validated',
      validatedAt: new Date(),
    };
  }

  async notifyPatient(id: string) {
    return {
      id,
      notified: true,
      notificationSentAt: new Date(),
    };
  }
}
