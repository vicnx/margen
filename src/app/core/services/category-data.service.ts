import { Injectable, inject } from '@angular/core';

import {
  CATEGORY_NAME_MAX,
  CATEGORY_UNIT_MAX,
  Category,
  CategoryDefinition,
} from '../models/category-data.model';
import { FieldValidationError } from '../models/field-error.model';
import { createId } from '../utils/id';
import { MargenDatabase } from './margen-database';

@Injectable({ providedIn: 'root' })
export class CategoryDataService {
  private readonly database = inject(MargenDatabase);

  async listById(): Promise<ReadonlyMap<string, Category>> {
    const categories = await this.database.categories.toArray();
    return new Map(categories.map((category) => [category.id, category]));
  }

  async listActive(): Promise<Category[]> {
    const categories = await this.database.categories.toArray();
    return categories
      .filter((category) => !category.archived)
      .sort((first, second) => first.name.localeCompare(second.name, 'es'));
  }

  getById(id: string): Promise<Category | undefined> {
    return this.database.categories.get(id);
  }

  async create(definition: CategoryDefinition): Promise<Category> {
    const now = new Date().toISOString();
    const category: Category = {
      ...prepareDefinition(definition),
      id: createId(),
      createdAt: now,
      updatedAt: now,
      archived: false,
    };

    await this.database.categories.add(category);
    return category;
  }

  async update(id: string, definition: CategoryDefinition): Promise<Category> {
    const prepared = prepareDefinition(definition);

    return this.database.transaction('rw', this.database.categories, async () => {
      const existing = await this.database.categories.get(id);
      if (!existing || existing.archived) {
        throw new Error('No se puede actualizar una categoría inexistente o archivada.');
      }

      const category: Category = {
        ...prepared,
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

function prepareDefinition(definition: CategoryDefinition): CategoryDefinition {
  const name = definition.name.trim();
  if (!name || name.length > CATEGORY_NAME_MAX) {
    throw new FieldValidationError(
      'name',
      `El nombre debe tener entre 1 y ${CATEGORY_NAME_MAX} caracteres.`,
    );
  }

  if (definition.type === 'monetary') {
    const currency = definition.currency.trim();
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new Error('La moneda debe usar un código ISO 4217 de tres letras.');
    }
    if (!Number.isSafeInteger(definition.limitMinorUnits) || definition.limitMinorUnits < 0) {
      throw new FieldValidationError(
        'limit',
        'El límite monetario debe ser cero o un número entero positivo de céntimos.',
      );
    }
    return { ...definition, name, currency };
  }

  const unit = definition.unit.trim();
  if (!unit || unit.length > CATEGORY_UNIT_MAX) {
    throw new FieldValidationError(
      'unit',
      `La unidad debe tener entre 1 y ${CATEGORY_UNIT_MAX} caracteres.`,
    );
  }
  if (!Number.isFinite(definition.limit) || definition.limit < 0) {
    throw new FieldValidationError(
      'limit',
      'El límite cuantificable debe ser cero o un número positivo.',
    );
  }
  return { ...definition, name, unit };
}
