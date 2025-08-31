import { db } from './index';
import { nanoid } from 'nanoid';
import { eq, and, or, desc, asc, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';

// Base types for all entities
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEntityInput {
  id?: string;
  [key: string]: any;
}

export interface UpdateEntityInput {
  [key: string]: any;
}

export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: {
    field: string;
    direction: 'asc' | 'desc';
  };
  where?: Record<string, any>;
  search?: {
    fields: string[];
    term: string;
  };
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Generic repository class
export abstract class BaseRepository<T extends BaseEntity, CreateInput extends CreateEntityInput, UpdateInput extends UpdateEntityInput> {
  protected abstract table: any;
  protected abstract schema: any;

  // Create
  async create(data: CreateInput): Promise<T> {
    const id = data.id || nanoid();
    const now = new Date();
    
    const insertData = {
      id,
      createdAt: now,
      updatedAt: now,
      ...this.sanitizeData(data),
    };

    const [result] = await db.insert(this.table).values(insertData).returning();
    return this.transformResult(result);
  }

  // Create many
  async createMany(data: CreateInput[]): Promise<T[]> {
    const now = new Date();
    const insertData = data.map(item => ({
      id: item.id || nanoid(),
      createdAt: now,
      updatedAt: now,
      ...this.sanitizeData(item),
    }));

    const results = await db.insert(this.table).values(insertData).returning();
    return results.map(result => this.transformResult(result));
  }

  // Find by ID
  async findById(id: string): Promise<T | null> {
    const [result] = await db
      .select()
      .from(this.table)
      .where(eq(this.table.id, id))
      .limit(1);

    return result ? this.transformResult(result) : null;
  }

  // Find one by criteria
  async findOne(criteria: Record<string, any>): Promise<T | null> {
    const whereConditions = this.buildWhereConditions(criteria);
    const [result] = await db
      .select()
      .from(this.table)
      .where(whereConditions)
      .limit(1);

    return result ? this.transformResult(result) : null;
  }

  // Find many with options
  async findMany(options: QueryOptions = {}): Promise<T[]> {
    let query = db.select().from(this.table);

    // Apply where conditions
    if (options.where) {
      query = query.where(this.buildWhereConditions(options.where));
    }

    // Apply search
    if (options.search) {
      const searchConditions = options.search.fields.map(field => 
        sql`${this.table[field]} LIKE ${`%${options.search!.term}%`}`
      );
      query = query.where(or(...searchConditions));
    }

    // Apply ordering
    if (options.orderBy) {
      const orderField = this.table[options.orderBy.field];
      if (orderField) {
        query = options.orderBy.direction === 'desc' 
          ? query.orderBy(desc(orderField))
          : query.orderBy(asc(orderField));
      }
    }

    // Apply pagination
    if (options.limit) {
      query = query.limit(options.limit);
    }
    if (options.offset) {
      query = query.offset(options.offset);
    }

    const results = await query;
    return results.map(result => this.transformResult(result));
  }

  // Find with pagination
  async findPaginated(page: number = 1, limit: number = 10, options: Omit<QueryOptions, 'limit' | 'offset'> = {}): Promise<PaginatedResult<T>> {
    const offset = (page - 1) * limit;
    
    // Get total count
    let countQuery = db.select({ count: sql<number>`count(*)` }).from(this.table);
    
    if (options.where) {
      countQuery = countQuery.where(this.buildWhereConditions(options.where));
    }
    
    if (options.search) {
      const searchConditions = options.search.fields.map(field => 
        sql`${this.table[field]} LIKE ${`%${options.search!.term}%`}`
      );
      countQuery = countQuery.where(or(...searchConditions));
    }

    const [{ count }] = await countQuery;
    
    // Get data
    const data = await this.findMany({
      ...options,
      limit,
      offset,
    });

    return {
      data,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  // Update by ID
  async updateById(id: string, data: UpdateInput): Promise<T | null> {
    const updateData = {
      ...this.sanitizeData(data),
      updatedAt: new Date(),
    };

    const [result] = await db
      .update(this.table)
      .set(updateData)
      .where(eq(this.table.id, id))
      .returning();

    return result ? this.transformResult(result) : null;
  }

  // Update by criteria
  async updateMany(criteria: Record<string, any>, data: UpdateInput): Promise<T[]> {
    const updateData = {
      ...this.sanitizeData(data),
      updatedAt: new Date(),
    };

    const results = await db
      .update(this.table)
      .set(updateData)
      .where(this.buildWhereConditions(criteria))
      .returning();

    return results.map(result => this.transformResult(result));
  }

  // Delete by ID
  async deleteById(id: string): Promise<boolean> {
    const [result] = await db
      .delete(this.table)
      .where(eq(this.table.id, id))
      .returning();

    return !!result;
  }

  // Delete by criteria
  async deleteMany(criteria: Record<string, any>): Promise<number> {
    const results = await db
      .delete(this.table)
      .where(this.buildWhereConditions(criteria))
      .returning();

    return results.length;
  }

  // Count
  async count(criteria?: Record<string, any>): Promise<number> {
    let query = db.select({ count: sql<number>`count(*)` }).from(this.table);
    
    if (criteria) {
      query = query.where(this.buildWhereConditions(criteria));
    }

    const [{ count }] = await query;
    return count;
  }

  // Exists
  async exists(criteria: Record<string, any>): Promise<boolean> {
    const count = await this.count(criteria);
    return count > 0;
  }

  // Protected methods for subclasses to override
  protected sanitizeData(data: Record<string, any>): Record<string, any> {
    // Remove undefined values and system fields
    const { id, createdAt, updatedAt, ...sanitized } = data;
    return Object.fromEntries(
      Object.entries(sanitized).filter(([_, value]) => value !== undefined)
    );
  }

  protected transformResult(result: any): T {
    // Convert timestamps to Date objects
    return {
      ...result,
      createdAt: new Date(result.createdAt),
      updatedAt: new Date(result.updatedAt),
    } as T;
  }

  protected buildWhereConditions(criteria: Record<string, any>): SQL {
    const conditions = Object.entries(criteria).map(([key, value]) => {
      if (value === null) {
        return sql`${this.table[key]} IS NULL`;
      }
      if (Array.isArray(value)) {
        return sql`${this.table[key]} IN (${value.join(',')})`;
      }
      return eq(this.table[key], value);
    });

    return conditions.length === 1 ? conditions[0] : and(...conditions);
  }
}
