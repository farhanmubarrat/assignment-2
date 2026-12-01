import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../../config";
import { authRepository } from "./auth.respository";
import AppError from "../../errors/AppError";
export const signupUserIntoDB = async (name, email, password, role) => {
    const existingUser = await authRepository.findUserByEmail(email);
    if (existingUser) {
        throw new AppError(409, "user already exist");
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const user = await authRepository.createUser(name, email, hashPassword, role);
    return user;
};
export const loginUserIntoDB = async (email, password) => {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
        throw new AppError(404, "user not found");
    }
    //   const user = result.rows[0];
    const matchPassword = await bcrypt.compare(password, user.password);
    if (!matchPassword) {
        throw new AppError(401, "invalid Password");
    }
    const jwtPayload = {
        id: user.id,
        role: user.role,
    };
    const accessToken = jwt.sign(jwtPayload, config.jwt_secret);
    return {
        accessToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};
export const authService = {
    signupUserIntoDB,
    loginUserIntoDB,
};
//# sourceMappingURL=auth.service.js.map