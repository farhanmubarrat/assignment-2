import { authService } from "./auth.service";
export const signup = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;
        const user = await authService.signupUserIntoDB(name, email, password, role || "attendee");
        res.status(201).json({
            success: true,
            message: "User crested successfully",
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.loginUserIntoDB(email, password);
        res.status(201).json({
            success: true,
            message: "User crested successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=auth.controller.js.map