export declare const signupUserIntoDB: (name: string, email: string, password: string, role: string) => Promise<any>;
export declare const loginUserIntoDB: (email: string, password: string) => Promise<{
    accessToken: string;
    user: {
        id: any;
        name: any;
        email: any;
        role: any;
    };
}>;
export declare const authService: {
    signupUserIntoDB: typeof signupUserIntoDB;
    loginUserIntoDB: typeof loginUserIntoDB;
};
//# sourceMappingURL=auth.service.d.ts.map