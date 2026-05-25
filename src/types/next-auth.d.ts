import "next-auth";

declare module "next-auth" {
    interface User {
        id: string;
        username: string;
        email: string;
        name?: string | null;
        isAdmin: boolean;
    }

    interface Session {
        user: User & {
            id: string;
            username: string;
            isAdmin: boolean;
        };
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        username: string;
        isAdmin: boolean;
    }
}

