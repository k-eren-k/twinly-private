"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface IntegrationSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    service?: string;
}

export function IntegrationSuccessModal({ isOpen, onClose, service }: IntegrationSuccessModalProps) {
    const serviceName = service ? service.charAt(0).toUpperCase() + service.slice(1) : "Account";

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="flex justify-center mb-4">
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", duration: 0.5 }}
                            className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center text-green-600"
                        >
                            <CheckCircle2 className="h-8 w-8" />
                        </motion.div>
                    </div>
                    <DialogTitle className="text-center text-xl">Connection Successful!</DialogTitle>
                    <DialogDescription className="text-center pt-2">
                        Your <strong>{serviceName}</strong> account has been successfully connected.
                        <br />
                        Our AI is now analyzing your data to build your Knowledge Base.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex justify-center pt-4 w-full">
                    <Button onClick={onClose} className="w-full sm:w-auto min-w-[120px]">
                        Awesome
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

