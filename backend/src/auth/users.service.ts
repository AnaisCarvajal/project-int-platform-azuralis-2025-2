import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { toSafeUser } from './safe-user';

// Lo único que un usuario puede cambiar de su propia cuenta
const EDITABLE_FIELDS = ['name', 'specialization', 'department', 'license'] as const;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findOne(id: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return toSafeUser(user);
  }

  async update(id: string, updateData: Partial<User>): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    for (const field of EDITABLE_FIELDS) {
      if (updateData?.[field] !== undefined) user[field] = updateData[field];
    }
    const updated = await this.userRepo.save(user);
    
    return toSafeUser(updated);
  }

  async addSearchHistory(userId: string, patientId: string, patientRut: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Parse existing search history
    let searchHistory: any[] = [];
    try {
      searchHistory = user.scanHistory ? JSON.parse(user.scanHistory) : [];
    } catch {
      searchHistory = [];
    }

    // Buscar si el paciente ya existe en el historial
    const existingIndex = searchHistory.findIndex(record => record.patientId === patientId);

    if (existingIndex !== -1) {
      // Si ya existe, SOLO actualizar la fecha y moverlo al principio
      searchHistory[existingIndex].searchedAt = new Date().toISOString();
      // Mover al principio (registro más reciente)
      const updatedRecord = searchHistory.splice(existingIndex, 1)[0];
      searchHistory.unshift(updatedRecord);
    } else {
      // Si NO existe, agregar nuevo registro al principio
      const newRecord = {
        patientId,
        patientRut,
        searchedAt: new Date().toISOString(),
      };
      searchHistory.unshift(newRecord);
    }

    // Limitar a últimos 50 registros ÚNICOS
    searchHistory = searchHistory.slice(0, 50);

    // Guardar de vuelta
    user.scanHistory = JSON.stringify(searchHistory);
    const updated = await this.userRepo.save(user);

    return toSafeUser(updated);
  }

async search(query: string) {
  if (!query || !query.trim()) {
    return [];
  }
  const cleaned = query.trim().toLowerCase();
  const rutNormalized = cleaned.replace(/[.\-]/g, '');
  return this.userRepo      
  .createQueryBuilder("user")      
  .where(
    `
    (replace(replace(user.rut, '.', ''), '-', '') ILIKE :rut
    OR user.email ILIKE :email
    OR user.name ILIKE :name)
    AND user.role IN ('doctor', 'nurse')
    `,
    {          
      rut: `%${rutNormalized}%`,          
      email: `%${cleaned}%`,          
      name: `%${cleaned}%`,        
    }      
  )      
  .select(["user.id", "user.name", "user.rut", "user.email", "user.role"])      
  .limit(10)      
  .getMany();
}
}
