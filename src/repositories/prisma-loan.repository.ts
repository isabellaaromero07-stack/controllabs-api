import { prisma } from '../config/prisma';
import { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import {
  Loan,
  LoanFilters,
  LoanRepository,
  LoanStatus
} from './loan.repository';

export class PrismaLoanRepository implements LoanRepository {
  private validateUUID(id: string, field: string): void {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El campo ${field} debe contener un UUID válido.`
      );
    }
  }

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    this.validateUUID(input.roomId, 'roomId');
    this.validateUUID(input.instructorId, 'instructorId');
    this.validateUUID(input.guardaId, 'guardaId');

    try {
      const loan = await prisma.loan.create({
        data: {
          roomId: input.roomId,
          instructorId: input.instructorId,
          guardaId: input.guardaId,
          numeroPc: input.numeroPc
        }
      });

      return this.toLoan(loan);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'NOT_FOUND',
          'El ambiente, instructor o guarda indicado no existe.'
        );
      }

      throw error;
    }
  }

  public async findAll(filters: LoanFilters = {}): Promise<Loan[]> {
    if (filters.roomId) {
      this.validateUUID(filters.roomId, 'roomId');
    }

    const loans = await prisma.loan.findMany({
      where: {
        ...(filters.roomId && { roomId: filters.roomId })
      },
      orderBy: { createdAt: 'desc' }
    });

    return loans.map((loan) => this.toLoan(loan));
  }

  public async findById(id: number): Promise<Loan | null> {
    const bigintId = this.toBigInt(id);

    const loan = await prisma.loan.findUnique({
      where: { id: bigintId }
    });

    return loan ? this.toLoan(loan) : null;
  }

  public async updateStatus(
    id: number,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const bigintId = this.toBigInt(id);

    const result = await prisma.loan.updateMany({
      where: {
        id: bigintId,
        estado: expectedStatus
      },
      data: {
        estado: status,
        ...(status === 'APROBADO_Y_FIRMADO' && {
          acceptedAt: new Date()
        })
      }
    });

    if (result.count === 0) {
      return null;
    }

    const updated = await prisma.loan.findUnique({
      where: { id: bigintId }
    });

    return updated ? this.toLoan(updated) : null;
  }

  private toBigInt(id: number): bigint {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo debe ser un número entero positivo y seguro.'
      );
    }

    return BigInt(id);
  }

  private toLoan(loan: {
    id: bigint;
    roomId: string;
    instructorId: string;
    guardaId: string;
    numeroPc: number;
    estado: string;
    createdAt: Date;
    acceptedAt: Date | null;
  }): Loan {
    const numericId = Number(loan.id);

    if (!Number.isSafeInteger(numericId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo supera el rango seguro de JavaScript.'
      );
    }

    return {
      id: numericId,
      roomId: loan.roomId,
      instructorId: loan.instructorId,
      guardaId: loan.guardaId,
      numeroPc: loan.numeroPc,
      estado: loan.estado as LoanStatus,
      createdAt: loan.createdAt.toISOString(),
      acceptedAt: loan.acceptedAt?.toISOString() ?? null
    };
  }
}