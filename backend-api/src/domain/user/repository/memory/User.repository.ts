import type { IUserRepository } from "../User.repository.interface";
import { LengthAwarePaginator } from "$/@frouvel/kaname/paginator";

type User = {
	id: number;
	name: string;
	email: string;
	age: number;
	createdAt: Date;
	updatedAt: Date;
};

export class InMemoryUserRepository implements IUserRepository {
	private users: User[] = [];
	private nextId = 1;

	async paginate(args: {
		page: number;
		perPage: number;
		search?: string;
	}): Promise<{
		data: {
			id: number;
			name: string;
			email: string;
			age: number;
			createdAt: Date;
			updatedAt: Date;
		}[];
		meta: LengthAwarePaginator<{
			id: number;
			name: string;
			email: string;
			age: number;
			createdAt: Date;
			updatedAt: Date;
		}>;
	}> {
		const term = args.search?.toLowerCase();
		const filtered = term
			? this.users.filter(
					(user) =>
						user.name.toLowerCase().includes(term) ||
						user.email.toLowerCase().includes(term),
				)
			: this.users;

		const start = (args.page - 1) * args.perPage;
		const data = filtered.slice(start, start + args.perPage);

		const meta = LengthAwarePaginator.create({
			data,
			total: filtered.length,
			perPage: args.perPage,
			currentPage: args.page,
		});

		return {
			data,
			meta,
		};
	}

	async findById(args: { id: number }) {
		return this.users.find((user) => user.id === args.id) ?? null;
	}

	async create(data: { name: string; email: string; age: number }) {
		const now = new Date();
		const user: User = {
			id: this.nextId++,
			name: data.name,
			email: data.email,
			age: data.age,
			createdAt: now,
			updatedAt: now,
		};
		this.users.push(user);
		return user;
	}

	async update(args: {
		id: number;
		data: {
			name?: string | undefined;
			email?: string | undefined;
			age?: number | undefined;
		};
	}) {
		const existing = await this.findById({ id: args.id });
		if (!existing) {
			throw new Error(`User ${args.id} not found`);
		}

		Object.assign(existing, args.data);
		existing.updatedAt = new Date();
		return existing;
	}

	async deleteById(args: { id: number }) {
		this.users = this.users.filter((user) => user.id !== args.id);
	}
}
