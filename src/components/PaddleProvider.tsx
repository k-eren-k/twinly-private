"use client";

import { initializePaddle, Paddle } from "@paddle/paddle-js";
import { createContext, useContext, useEffect, useState } from "react";

const PaddleContext = createContext<Paddle | undefined>(undefined);

export function PaddleProvider({ children }: { children: React.ReactNode }) {
    const [paddle, setPaddle] = useState<Paddle>();

    useEffect(() => {
        // Initialize Paddle JS only on the client
        initializePaddle({
            environment: process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === "sandbox" ? "sandbox" : "production",
            token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "",
        }).then((paddleInstance) => {
            if (paddleInstance) {
                setPaddle(paddleInstance);
            }
        });
    }, []);

    return (
        <PaddleContext.Provider value={paddle}>
            {children}
        </PaddleContext.Provider>
    );
}

export function usePaddle() {
    return useContext(PaddleContext);
}
