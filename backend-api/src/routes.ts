import { Elysia, t } from "elysia";
import type { Application } from "$/@frouvel/kaname/foundation";
import { ApiResponse } from "$/@frouvel/kaname/http/ApiResponse";
import type { PaginateUserUsecase } from "$/domain/user/usecase/PaginateUser.usecase";
import type { CreateUserUseCase } from "$/domain/user/usecase/CreateUser.usecase";
import type { FindUserByIdUseCase } from "$/domain/user/usecase/FindUserById.usecase";
import type { UpdateUserUseCase } from "$/domain/user/usecase/UpdateUser.usecase";
import type { DeleteUserByIdUseCase } from "$/domain/user/usecase/DeleteUserById.usecase";

export const registerRoutes = (
	server: Elysia,
	container: Application,
): Elysia => {
	server.get("/", () => ({ status: "ok" }));

	server.get("/health", () => "ok");

	server.get(
		"/users",
		async ({ query, set }) => {
			try {
				const paginateUserUsecase = container.make<PaginateUserUsecase>(
					"PaginateUserUsecase",
				);

				const result = await paginateUserUsecase.execute({
					page: query.page ?? 1,
					perPage: query.limit ?? 10,
					search: query.search,
				});

				const res = ApiResponse.success({
					data: result.users,
					meta: result.meta.toResponse().meta,
				});

				set.status = res.status;
				return res.body;
			} catch (error) {
				const res = ApiResponse.method.get.error(error);
				set.status = res.status;
				return res.body;
			}
		},
		{
			query: t.Object({
				page: t.Numeric({ default: 1 }),
				limit: t.Numeric({ default: 10 }),
				search: t.Optional(t.String()),
			}),
		},
	);

	server.post(
		"/users",
		async ({ body, set }) => {
			try {
				const createUserUseCase =
					container.make<CreateUserUseCase>("CreateUserUseCase");

				const user = await createUserUseCase.execute({
					name: body.name,
					email: body.email,
					age: body.age,
				});

				const res = ApiResponse.success(user);
				set.status = 201;
				return res.body;
			} catch (error) {
				const res = ApiResponse.method.post.error(error);
				set.status = res.status;
				return res.body;
			}
		},
		{
			body: t.Object({
				name: t.String(),
				email: t.String({ format: "email" }),
				age: t.Numeric(),
			}),
		},
	);

	server.get(
		"/users/:id",
		async ({ params, set }) => {
			try {
				const findUserByIdUseCase = container.make<FindUserByIdUseCase>(
					"FindUserByIdUseCase",
				);

				const user = await findUserByIdUseCase.execute({
					id: Number(params.id),
				});

				const res = ApiResponse.success(user);
				set.status = res.status;
				return res.body;
			} catch (error) {
				const res = ApiResponse.method.get.error(error);
				set.status = res.status;
				return res.body;
			}
		},
		{
			params: t.Object({
				id: t.Numeric(),
			}),
		},
	);

	server.patch(
		"/users/:id",
		async ({ params, body, set }) => {
			try {
				const updateUserUseCase =
					container.make<UpdateUserUseCase>("UpdateUserUseCase");

				const user = await updateUserUseCase.execute({
					id: Number(params.id),
					data: body,
				});

				const res = ApiResponse.success(user);
				set.status = res.status;
				return res.body;
			} catch (error) {
				const res = ApiResponse.method.patch.error(error);
				set.status = res.status;
				return res.body;
			}
		},
		{
			params: t.Object({
				id: t.Numeric(),
			}),
			body: t.Object({
				name: t.Optional(t.String()),
				email: t.Optional(t.String({ format: "email" })),
				age: t.Optional(t.Numeric()),
			}),
		},
	);

	server.delete(
		"/users/:id",
		async ({ params, set }) => {
			try {
				const deleteUserByIdUseCase = container.make<DeleteUserByIdUseCase>(
					"DeleteUserByIdUseCase",
				);

				await deleteUserByIdUseCase.execute({ id: Number(params.id) });

				set.status = 204;
				return null;
			} catch (error) {
				const res = ApiResponse.method.delete.error(error);
				set.status = res.status;
				return res.body;
			}
		},
		{
			params: t.Object({
				id: t.Numeric(),
			}),
		},
	);

	return server;
};
