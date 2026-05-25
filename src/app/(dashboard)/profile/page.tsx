"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    User, Shield, Settings, Bell, Palette, Globe,
    Camera, Key, Mail, Phone, MapPin, Calendar,
    ArrowLeft, Save, Eye, EyeOff, Trash2, Upload
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";

export default function ProfilePage() {
    const { t } = useLanguage();
    const searchParams = useSearchParams();
    const activeTab = searchParams.get("tab") || "account";

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const tabs = [
        { id: "account", label: t("profile.tabs.account") || "Account", icon: User },
        { id: "security", label: t("profile.tabs.security") || "Security", icon: Shield },
        { id: "preferences", label: t("profile.tabs.preferences") || "Preferences", icon: Settings },
        { id: "notifications", label: t("profile.tabs.notifications") || "Notifications", icon: Bell },
    ];

    return (
        <LanguageProvider>
            <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
                <PublicNavbar />

                <main className="pt-24 pb-20">
                    <div className="container mx-auto px-4 max-w-6xl">
                        {/* Header */}
                        <div className="mb-8">
                            <Link href="/dashboard">
                                <Button variant="ghost" className="mb-4 gap-2">
                                    <ArrowLeft className="w-4 h-4" />
                                    {t("profile.backToDashboard") || "Back to Dashboard"}
                                </Button>
                            </Link>
                            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
                                {t("profile.title") || "Account Settings"}
                            </h1>
                            <p className="text-zinc-600 dark:text-zinc-400 mt-2">
                                {t("profile.subtitle") || "Manage your account settings and preferences"}
                            </p>
                        </div>

                        {/* Profile Overview Card */}
                        <Card className="mb-8">
                            <CardContent className="p-6">
                                <div className="flex items-center gap-6">
                                    <Avatar className="w-20 h-20">
                                        <AvatarImage src="/avatars/default.png" />
                                        <AvatarFallback className="text-2xl">JD</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <h2 className="text-xl font-semibold">John Doe</h2>
                                        <p className="text-zinc-600 dark:text-zinc-400">john@example.com</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Badge variant="secondary">Free Plan</Badge>
                                            <Badge variant="outline">Verified</Badge>
                                        </div>
                                    </div>
                                    <Button variant="outline" className="gap-2">
                                        <Camera className="w-4 h-4" />
                                        {t("profile.changeAvatar") || "Change Avatar"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tabs */}
                        <Tabs value={activeTab} className="space-y-6">
                            <TabsList className="grid w-full grid-cols-4">
                                {tabs.map(tab => {
                                    const Icon = tab.icon;
                                    return (
                                        <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
                                            <Icon className="w-4 h-4" />
                                            {tab.label}
                                        </TabsTrigger>
                                    );
                                })}
                            </TabsList>

                            {/* Account Tab */}
                            <TabsContent value="account" className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <User className="w-5 h-5" />
                                            {t("profile.account.title") || "Account Information"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.account.description") || "Update your personal information"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="firstName">{t("profile.account.firstName") || "First Name"}</Label>
                                                <Input id="firstName" defaultValue="John" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="lastName">{t("profile.account.lastName") || "Last Name"}</Label>
                                                <Input id="lastName" defaultValue="Doe" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="email">{t("profile.account.email") || "Email"}</Label>
                                                <Input id="email" type="email" defaultValue="john@example.com" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="phone">{t("profile.account.phone") || "Phone"}</Label>
                                                <Input id="phone" type="tel" placeholder="+90 555 123 4567" />
                                            </div>
                                            <div className="space-y-2 md:col-span-2">
                                                <Label htmlFor="bio">{t("profile.account.bio") || "Bio"}</Label>
                                                <Textarea
                                                    id="bio"
                                                    placeholder={t("profile.account.bioPlaceholder") || "Tell us about yourself..."}
                                                    className="min-h-[100px]"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <Button className="gap-2">
                                                <Save className="w-4 h-4" />
                                                {t("profile.saveChanges") || "Save Changes"}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Security Tab */}
                            <TabsContent value="security" className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Key className="w-5 h-5" />
                                            {t("profile.security.password.title") || "Change Password"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.security.password.description") || "Update your password to keep your account secure"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="currentPassword">{t("profile.security.currentPassword") || "Current Password"}</Label>
                                            <div className="relative">
                                                <Input
                                                    id="currentPassword"
                                                    type={showCurrentPassword ? "text" : "password"}
                                                    value={currentPassword}
                                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                >
                                                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="newPassword">{t("profile.security.newPassword") || "New Password"}</Label>
                                            <div className="relative">
                                                <Input
                                                    id="newPassword"
                                                    type={showNewPassword ? "text" : "password"}
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                >
                                                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="confirmPassword">{t("profile.security.confirmPassword") || "Confirm New Password"}</Label>
                                            <div className="relative">
                                                <Input
                                                    id="confirmPassword"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                >
                                                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <Button className="gap-2">
                                                <Key className="w-4 h-4" />
                                                {t("profile.security.updatePassword") || "Update Password"}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Shield className="w-5 h-5" />
                                            {t("profile.security.twoFactor.title") || "Two-Factor Authentication"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.security.twoFactor.description") || "Add an extra layer of security to your account"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{t("profile.security.twoFactor.status") || "Two-Factor Authentication"}</p>
                                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                    {t("profile.security.twoFactor.statusDesc") || "Not enabled"}
                                                </p>
                                            </div>
                                            <Button variant="outline">
                                                {t("profile.security.twoFactor.enable") || "Enable"}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-red-600">
                                            <Trash2 className="w-5 h-5" />
                                            {t("profile.security.danger.title") || "Danger Zone"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.security.danger.description") || "Irreversible actions that affect your account"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between p-4 border border-red-200 dark:border-red-800 rounded-lg">
                                                <div>
                                                    <p className="font-medium text-red-900 dark:text-red-100">
                                                        {t("profile.security.danger.deleteAccount") || "Delete Account"}
                                                    </p>
                                                    <p className="text-sm text-red-700 dark:text-red-300">
                                                        {t("profile.security.danger.deleteAccountDesc") || "Permanently delete your account and all data"}
                                                    </p>
                                                </div>
                                                <Button variant="destructive" size="sm">
                                                    {t("profile.security.danger.delete") || "Delete"}
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Preferences Tab */}
                            <TabsContent value="preferences" className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Globe className="w-5 h-5" />
                                            {t("profile.preferences.language.title") || "Language & Region"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.preferences.language.description") || "Choose your preferred language and region settings"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-2">
                                            <Label>{t("profile.preferences.language.select") || "Language"}</Label>
                                            <Select defaultValue="tr">
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="en">English</SelectItem>
                                                    <SelectItem value="tr">Türkçe</SelectItem>
                                                    <SelectItem value="es">Español</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t("profile.preferences.timezone") || "Timezone"}</Label>
                                            <Select defaultValue="Europe/Istanbul">
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Europe/Istanbul">Europe/Istanbul (GMT+3)</SelectItem>
                                                    <SelectItem value="America/New_York">America/New_York (GMT-5)</SelectItem>
                                                    <SelectItem value="Asia/Tokyo">Asia/Tokyo (GMT+9)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Palette className="w-5 h-5" />
                                            {t("profile.preferences.appearance.title") || "Appearance"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.preferences.appearance.description") || "Customize how the application looks and feels"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-2">
                                            <Label>{t("profile.preferences.theme") || "Theme"}</Label>
                                            <Select defaultValue="system">
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="light">{t("profile.preferences.themeLight") || "Light"}</SelectItem>
                                                    <SelectItem value="dark">{t("profile.preferences.themeDark") || "Dark"}</SelectItem>
                                                    <SelectItem value="system">{t("profile.preferences.themeSystem") || "System"}</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Label>{t("profile.preferences.animations") || "Animations"}</Label>
                                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                    {t("profile.preferences.animationsDesc") || "Enable smooth transitions and animations"}
                                                </p>
                                            </div>
                                            <Switch defaultChecked />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Notifications Tab */}
                            <TabsContent value="notifications" className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Bell className="w-5 h-5" />
                                            {t("profile.notifications.title") || "Notification Preferences"}
                                        </CardTitle>
                                        <CardDescription>
                                            {t("profile.notifications.description") || "Choose what notifications you want to receive"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label>{t("profile.notifications.email") || "Email Notifications"}</Label>
                                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                        {t("profile.notifications.emailDesc") || "Receive notifications via email"}
                                                    </p>
                                                </div>
                                                <Switch defaultChecked />
                                            </div>
                                            <Separator />
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label>{t("profile.notifications.security") || "Security Alerts"}</Label>
                                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                        {t("profile.notifications.securityDesc") || "Get notified about security events"}
                                                    </p>
                                                </div>
                                                <Switch defaultChecked />
                                            </div>
                                            <Separator />
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label>{t("profile.notifications.updates") || "Product Updates"}</Label>
                                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                        {t("profile.notifications.updatesDesc") || "Receive updates about new features"}
                                                    </p>
                                                </div>
                                                <Switch defaultChecked />
                                            </div>
                                            <Separator />
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label>{t("profile.notifications.marketing") || "Marketing Communications"}</Label>
                                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                        {t("profile.notifications.marketingDesc") || "Receive marketing emails and promotions"}
                                                    </p>
                                                </div>
                                                <Switch />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </main>
                <Footer />
            </div>
        </LanguageProvider>
    );
}
