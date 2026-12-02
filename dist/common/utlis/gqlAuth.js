"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLAuthentication = exports.getGQLAuthenticationCredentials = void 0;
const enum_1 = require("../enum");
const authentication_middleware_1 = require("../../middleware/authentication.middleware");
const getGQLAuthenticationCredentials = async (ctx) => {
    const { user, payload } = ctx.req.raw;
    return { user, payload };
};
exports.getGQLAuthenticationCredentials = getGQLAuthenticationCredentials;
const GQLAuthentication = async ({ ctx, tokenType = enum_1.tokenTypeEnum.ACCESS }) => {
    await (0, authentication_middleware_1.bearerAuth)({ req: ctx.req });
    const { user, payload } = ctx.req;
    return { user, payload };
};
exports.GQLAuthentication = GQLAuthentication;
