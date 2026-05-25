"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Instagram, ExternalLink, Camera, Heart, Layers, Loader2, AlertCircle, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface InstagramFeedProps {
  username: string;
  className?: string;
  rapidApiKey?: string; 
}

interface InstagramPost {
  id: string;
  url: string;
  displayUrl: string;
  likes: number;
  type: "image" | "video" | "carousel";
}

interface InstagramProfile {
  username: string;
  fullName: string;
  biography: string;
  profilePicUrl: string;
  isPrivate: boolean;
  posts: InstagramPost[];
}

export function InstagramFeed({ username, className = "", rapidApiKey }: InstagramFeedProps) {
  const theme = useWidgetTheme();
  const [profile, setProfile] = useState<InstagramProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const profileUrl = `https://instagram.com/${username}`;

  useEffect(() => {
    let isMounted = true;

    const fetchPosts = async () => {
      if (!username) return;
      
      setLoading(true);
      setError(false);

      try {
        let fetchedData: InstagramProfile | null = null;

        if (rapidApiKey) {
          // Placeholder for real RapidAPI fetch
           console.log("API Key found, attempting fetch...");
        } 
        
        // Fallback / Demo Mode
        if (!fetchedData) {
           await new Promise(resolve => setTimeout(resolve, 1500));
           
           // Simulate private account if username has 'private' in it, for testing
           const isPrivate = username.toLowerCase().includes('private');
           
           fetchedData = {
             username: username,
             fullName: username.charAt(0).toUpperCase() + username.slice(1),
             biography: isPrivate ? "Welcome to my private world ✨" : "Digital Creator | Photography & Tech 📸",
             profilePicUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
             isPrivate: isPrivate,
             posts: isPrivate ? [] : Array.from({ length: 9 }).map((_, i) => ({
               id: `post-${i}`,
               url: profileUrl,
               displayUrl: `https://picsum.photos/seed/${username}Post${i}/400/400`,
               likes: Math.floor(Math.random() * 2000) + 100,
               type: i % 3 === 0 ? "carousel" : "image"
             }))
           };
        }

        if (isMounted) {
          setProfile(fetchedData);
          setLoading(false);
        }
      } catch (err) {
        console.error("Instagram fetch error:", err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    fetchPosts();

    return () => {
      isMounted = false;
    };
  }, [username, rapidApiKey, profileUrl]);

  if (!username) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("relative overflow-hidden p-6", className)}
      style={{
        background: theme.container.background,
        borderRadius: theme.container.borderRadius,
        borderWidth: theme.container.borderWidth,
        borderStyle: "solid",
        borderColor: theme.container.borderColor,
        boxShadow: theme.container.boxShadow,
        backdropFilter: theme.container.backdropBlur,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-2">
        <div className="flex items-center gap-3">
          <div className="relative group">
            <div
              className="absolute -inset-1 blur opacity-25 group-hover:opacity-50 transition duration-500"
              style={{
                background: theme.header.iconBackground,
                borderRadius: theme.button.primary.borderRadius,
              }}
            />
            <div
              className="relative p-2.5 shadow-lg"
              style={{
                background: theme.header.iconBackground,
                color: theme.header.iconColor,
                borderRadius: theme.button.primary.borderRadius,
              }}
            >
              <Instagram className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h3
              className="text-sm font-bold tracking-tight leading-none"
              style={{
                color: theme.header.titleColor,
                fontFamily: theme.text.fontFamily,
              }}
            >
              Instagram
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <Camera className="w-3 h-3" style={{ color: theme.text.accent }} />
              <span
                className="text-[10px] font-medium uppercase tracking-[0.1em]"
                style={{ color: theme.header.subtitleColor }}
              >
                Profile
              </span>
            </div>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-1.5 px-3 py-1.5 transition-all duration-300 hover:brightness-110"
          style={{
            background: theme.input.background,
            borderRadius: theme.badge.borderRadius,
            color: theme.text.primary,
          }}
        >
          <span className="text-[11px] font-bold">@{username}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Content Area */}
      <div 
        className="relative min-h-[300px] flex flex-col"
        style={{
          background: theme.card.background,
          borderRadius: theme.card.borderRadius,
          borderWidth: theme.container.borderWidth,
          borderStyle: "solid",
          borderColor: theme.card.borderColor,
          overflow: "hidden"
        }}
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            >
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: theme.text.accent }} />
              <span className="text-xs font-medium" style={{ color: theme.text.secondary }}>Loading profile...</span>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center"
            >
              <AlertCircle className="w-8 h-8 text-red-400" />
              <span className="text-xs font-medium text-red-400">Could not load profile.</span>
            </motion.div>
          ) : profile?.isPrivate ? (
            <motion.div
              key="private"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center p-8 text-center h-full min-h-[300px]"
            >
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 p-1 mb-4" style={{ borderColor: theme.text.accent }}>
                 <div className="w-full h-full rounded-full overflow-hidden bg-zinc-800">
                    <img src={profile.profilePicUrl} alt={profile.fullName} className="w-full h-full object-cover" />
                 </div>
              </div>
              <h4 className="text-lg font-bold mb-1" style={{ color: theme.header.titleColor }}>{profile.fullName}</h4>
              <p className="text-xs mb-4 max-w-[80%]" style={{ color: theme.text.secondary }}>{profile.biography}</p>
              
              <div className="flex flex-col items-center gap-2 mt-2 px-4 py-3 rounded-lg" style={{ background: theme.input.background, border: `1px solid ${theme.input.borderColor}` }}>
                 <Lock className="w-5 h-5 mb-1" style={{ color: theme.text.secondary }} />
                 <p className="text-xs font-medium" style={{ color: theme.text.primary }}>This account is private</p>
                 <p className="text-[10px]" style={{ color: theme.text.secondary }}>Follow to see their photos and videos.</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-3 gap-1 px-1 py-1 flex-1"
            >
              {profile?.posts.map((post, i) => (
                <motion.a
                  key={post.id}
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 0.98, zIndex: 10 }}
                  className="relative aspect-square overflow-hidden group/item flex items-center justify-center bg-zinc-900"
                >
                  <img
                    src={post.displayUrl}
                    alt={`Instagram post by ${username}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover/item:scale-110"
                    loading="lazy"
                  />

                  {/* Overlay */}
                  <div className="absolute inset-0 opacity-0 group-hover/item:opacity-100 transition-all duration-300 flex items-center justify-center gap-3 bg-black/50 backdrop-blur-[1px]">
                    <div className="flex items-center gap-1 text-white scale-90 group-hover/item:scale-100 transition-transform">
                      <Heart className="w-3.5 h-3.5 fill-white" />
                      <span className="text-[10px] font-bold">{post.likes}</span>
                    </div>
                    {post.type === "carousel" && (
                       <div className="flex items-center gap-1 text-white scale-90 group-hover/item:scale-100 transition-transform">
                        <Layers className="w-3.5 h-3.5 fill-white" />
                      </div>
                    )}
                  </div>
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <p
        className="mt-6 text-[10px] text-center font-bold uppercase tracking-[0.2em]"
        style={{ color: theme.text.secondary }}
      >
        Follow for daily updates
      </p>

      {/* Background Glow */}
      <div
        className="absolute -bottom-12 -right-12 w-32 h-32 blur-[60px] rounded-full pointer-events-none"
        style={{ background: `${theme.text.accent}10` }}
      />
    </motion.div>
  );
}
