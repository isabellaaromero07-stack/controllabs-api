import { Request, Response } from 'express';

export class EquipmentController {
  public static createEquipment = (req: Request, res: Response): void => {
    // TODO: llamar al servicio con req.body (equipo y ambiente al que pertenece) y responder 201.
    res.status(501).json({
      success: false,
      message: 'El registro de equipos todavía no está implementado.'
    });
  };

  public static getEquipment = (req: Request, res: Response): void => {
    const { roomId } = req.query;
    // TODO: si llega roomId, filtrar por ese ambiente; si no, listar todos los equipos.
    res.status(501).json({
      success: false,
      message: roomId
        ? `El listado de equipos del ambiente ${roomId} todavía no está implementado.`
        : 'El listado de equipos todavía no está implementado.'
    });
  };

  public static updateEquipment = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id y los campos de req.body al servicio (estado técnico o ubicación).
    res.status(501).json({
      success: false,
      message: `La actualización parcial del equipo ${id} todavía no está implementada.`
    });
  };
}