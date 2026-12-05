import { Request, Response } from 'express';
import { incidentService } from '../container';
import {
  ICreateIncidentDTO,
  IncidentPriority,
  IncidentStatus,
  IUpdateIncidentDTO
} from '../dtos/incident.dto';

export class IncidentController {
  public static createIncident = async (req: Request, res: Response): Promise<void> => {
    const incident = await incidentService.createIncident(
      req.body as ICreateIncidentDTO
    );
    res.status(201).json({ success: true, data: incident });
  };

  // Historial de novedades. Filtros opcionales: estado, prioridad y equipmentId
  public static getIncidents = async (req: Request, res: Response): Promise<void> => {
    const incidents = await incidentService.getIncidents({
      estado: req.query.estado as IncidentStatus | undefined,
      prioridad: req.query.prioridad as IncidentPriority | undefined,
      equipmentId: req.query.equipmentId as string | undefined
    });
    res.status(200).json({ success: true, data: incidents });
  };

  public static updateIncidentStatus = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { estado } = req.body as IUpdateIncidentDTO;
    const incident = await incidentService.updateIncidentStatus(
      req.params.id as string,
      estado
    );
    res.status(200).json({ success: true, data: incident });
  };
}