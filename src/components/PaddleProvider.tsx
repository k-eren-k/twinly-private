"use client";

import { initializePaddle, Paddle } from "@paddle/paddle-js";
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_PADDLE_CLIENT_TOKEN } from "@/lib/paddle-utils";

const PaddleContext = createContext<Paddle | undefined>(undefined);

export function PaddleProvider({ children }: { children: React.ReactNode }) {
    const [paddle, setPaddle] = useState<Paddle>();

    useEffect(() => {
        const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || DEFAULT_PADDLE_CLIENT_TOKEN;
        const detectedEnv = token.startsWith("live_") 
            ? "production" 
            : token.startsWith("test_") 
                ? "sandbox" 
                : (process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT === "sandbox" ? "sandbox" : "production");

        // Initialize Paddle JS only on the client
        initializePaddle({
            environment: detectedEnv as any,
            token: token,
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
