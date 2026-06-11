"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function GlobalCursor({ cursor }: { cursor: string }) {
    const [pos, setPos] = useState({ x: -100, y: -100 });
    const [isVisible, setIsVisible] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const [isPressed, setIsPressed] = useState(false);
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    const latestPosRef = useRef({ x: -100, y: -100 });
    const rafRef = useRef<number | null>(null);

    useEffect(() => {
        const touchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        setIsTouchDevice(touchDevice);
        if (touchDevice) return;

        const flushPosition = () => {
            setPos(latestPosRef.current);
            rafRef.current = null;
        };

        const handleMouseMove = (e: MouseEvent) => {
            latestPosRef.current = { x: e.clientX, y: e.clientY };
            setIsVisible(true);
            const target = e.target as HTMLElement;
            setIsHovering(!!target.closest('a, button, [role="button"], input, select, textarea, .cursor-pointer'));

            if (rafRef.current === null) {
                rafRef.current = window.requestAnimationFrame(flushPosition);
            }
        };

        const handleMouseDown = () => setIsPressed(true);
        const handleMouseUp = () => setIsPressed(false);

        // Hide native cursor
        document.body.style.cursor = 'none';
        const style = document.createElement('style');
        style.id = 'hide-cursor-style-global';
        style.innerHTML = '* { cursor: none !important; }';
        document.head.appendChild(style);

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mousedown", handleMouseDown);
        window.addEventListener("mouseup", handleMouseUp);

        return () => {
            if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current);
                rafRef.current = null;
            }

            document.body.style.cursor = '';
            const s = document.getElementById('hide-cursor-style-global');
            if (s) s.remove();

            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mousedown", handleMouseDown);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, []);

    if (isTouchDevice) return null;
    const url = cursor.match(/url\(['"]?(.*?)['"]?\)/)?.[1];
    if (!url || cursor === 'auto' || cursor === 'default') return null;

    return (
        <motion.div
            className="fixed pointer-events-none z-[99999] will-change-transform"
            animate={{
                x: pos.x - 24,
                y: pos.y - 24,
                scale: isPressed ? 0.8 : isHovering ? 1.2 : 1,
                opacity: isVisible ? 1 : 0
            }}
            transition={{
                x: { duration: 0 },
                y: { duration: 0 },
                scale: {
                    type: "spring",
                    damping: 30,
                    stiffness: 300,
                    mass: 0.5
                }
            }}
        >
            <img src={url} alt="" className="w-12 h-12 object-contain drop-shadow-2xl" />
        </motion.div>
    );
}

