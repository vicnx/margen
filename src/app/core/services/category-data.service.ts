import { Injectable, inject } from '@angular/core';

import { Category, CategoryDefinition } from '../models/category-data.model';
import { FieldValidationError } from '../models/field-error.model';
import { createId } from '../utils/id';
import { MargenDatabase } from './margen-database';

@Injectable({ providedIn: 'root' })
export class CategoryDataService {
  private readonly database = inject(MargenDatabase);

  async listAll(): Promise<Category[]> {
    const categories = await this.database.categories.toArray();
    return categories.sort(byName);
  }

  async listActive(): Promise<Category[]> {
    const categories = await this.listAll();
    return categories.filter((category) => !category.archived);
  }

  getById(id: string): Promise<Category | undefined> {
    return this.database.categories.get(id);
  }

  async create(definition: CategoryDefinition): Promise<Category> {
    const normalizedDefinition = normalizeDefinition(definition);
    validateDefinition(normalizedDefinition);

    const now = new Date().toISOString();
    const category: Category = {
      ...normalizedDefinition,
      id: createId(),
      createdAt: now,
      updatedAt: now,
      archived: false,
    };

    await this.database.categories.add(category);
    return category;
  }

  async update(id: string, definition: CategoryDefinition): Promise<Category> {
    const normalizedDefinition = normalizeDefinition(definition);
    validateDefinition(normalizedDefinition);

    return this.database.transaction('rw', this.database.categories, async () => {
      const existing = await this.database.categories.get(id);
      if (!existing || existing.archived) {
        throw new Error('No se puede actualizar una categoría inexistente o archivada.');
      }

      const category: Category = {
        ...normalizedDefinition,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
        archived: false,
      };
      await this.database.categories.put(category);
      return category;
    });
  }

  archive(id: string): Promise<void> {
    return this.database.transaction('rw', this.database.categories, async () => {
      const category = await this.database.categories.get(id);
      if (!category || category.archived) return;

      await this.database.categories.put({
        ...category,
        archived: true,
        updatedAt: new Date().toISOString(),
      });
    });
  }
}

function validateDefinition(definition: CategoryDefinition): void {
  if (!definition.name || definition.name.length > 80) {
    throw new FieldValidationError('name', 'El nombre debe tener entre 1 y 80 caracteres.');
  }

  if (definition.type === 'monetary') {
    if (!/^[A-Z]{3}$/.test(definition.currency)) {
      throw new Error('La moneda debe usar un código ISO 4217 de tres letras.');
    }
    if (!Number.isSafeInteger(definition.limitMinorUnits) || definition.limitMinorUnits < 0) {
      throw new FieldValidationError(
        'limit',
        'El límite monetario debe ser cero o un número entero positivo de céntimos.',
      );
    }
    return;
  }

  if (!definition.unit || definition.unit.length > 30) {
    throw new FieldValidationError('unit', 'La unidad debe tener entre 1 y 30 caracteres.');
  }
  if (!Number.isFinite(definition.limit) || definition.limit < 0) {
    throw new FieldValidationError(
      'limit',
      'El límite cuantificable debe ser cero o un número positivo.',
    );
  }
}

function normalizeDefinition(definition: CategoryDefinition): CategoryDefinition {
  if (definition.type === 'monetary') {
    return { ...definition, name: definition.name.trim(), currency: definition.currency.trim() };
  }

  return { ...definition, name: definition.name.trim(), unit: definition.unit.trim() };
}

function byName(first: Category, second: Category): number {
  return first.name.localeCompare(second.name, 'es');
}
