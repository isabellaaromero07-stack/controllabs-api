import { prisma } from '../config/prisma';

export class DashboardService {
  public async getSummary() {
    const [
      usuarios,
      ambientesActivos,
      equiposOperativos,
      novedadesPrioritariasSinResolver
    ] = await Promise.all([
      prisma.user.count(),
      prisma.room.count({
        where: { estado: 'OPERATIVO' }
      }),
      prisma.equipment.count({
        where: { estado: 'OPERATIVO' }
      }),
      prisma.incident.count({
        where: {
          prioridad: 'ALTA',
          estado: {
            in: ['PENDIENTE', 'EN_PROCESO']
          }
        }
      })
    ]);

    return {
      usuarios,
      ambientesActivos,
      equiposOperativos,
      novedadesPrioritariasSinResolver
    };
  }
}