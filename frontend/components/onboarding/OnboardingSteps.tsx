"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { api } from "@/lib/axios"
import { getPublicOrderUrl } from "@/lib/public-order-url";
import { toast } from "sonner";
import { CheckCircle2, Shield, Truck, Package, Link2, Copy } from "lucide-react";
import { useSearchParams } from "next/navigation"; // 🚨 Import useSearchParams

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import PrimaryButton from "@/components/shared/PrimaryButton";
import SecondaryButton from "@/components/shared/SecondaryButton";

interface StepProps {
    businessId: string;
    onNext: () => void;
    onSkip: () => void;
}

// 🚨 Step 2: Connect Facebook
export function MetaStep({ businessId, onNext, onSkip }: StepProps) {
    // 🚨 FIXED: Changed from "Onboarding.formLink" to "Onboarding.meta"
    const t = useTranslations("Onboarding.meta");
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();

    // 🚨 NEW: Check if we're returning from a successful OAuth
    useEffect(() => {
        if (searchParams.get("status") === "success") {
            onNext();
        }
    }, [searchParams, onNext]);

    const handleConnect = async () => {
        setLoading(true);
        try {
            const res = await api.get("/integrations/meta/connect", {
                headers: { "x-business-id": businessId }
            });
            window.location.href = res.data.authUrl;
        } catch (error) {
            toast.error("Failed to initialize Meta connection.");
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-lg overflow-hidden bg-white/40 p-0 backdrop-blur-xl dark:bg-black/40 border-black/5 dark:border-white/10">
            <CardContent className="p-8 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6">
                    <Shield className="w-8 h-8 text-blue-500" />
                </div>
                <h2 className="font-raleway text-2xl font-semibold mb-2">{t("title")}</h2>
                <p className="text-sm text-muted-foreground mb-8">
                    {t("desc")}
                </p>
                <div className="w-full space-y-3">
                    <PrimaryButton
                        btnText={loading ? "Connecting..." : t("connectBtn")}
                        onClick={handleConnect}
                        isDisable={loading}
                        className="w-full *:w-full"
                    />
                    <SecondaryButton btnText={t("skipBtn")} onClick={onSkip} className="w-full *:w-full" />
                </div>
            </CardContent>
        </Card>
    );
}

// 🚨 Step 3: Connect Steadfast
export function SteadfastStep({ businessId, onNext, onSkip }: StepProps) {
    const t = useTranslations("Onboarding.steadfast");
    const [loading, setLoading] = useState(false);
    const [apiKey, setApiKey] = useState("");
    const [secretKey, setSecretKey] = useState("");

    const handleConnect = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/couriers", {
                provider: "STEADFAST",
                apiKey,
                secretKey
            }, {
                headers: { "x-business-id": businessId }
            });
            toast.success("Steadfast connected!");
            onNext();
        } catch (error) {
            toast.error("Failed to connect Steadfast. Check your keys.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-lg overflow-hidden bg-white/40 p-0 backdrop-blur-xl dark:bg-black/40 border-black/5 dark:border-white/10">
            <CardContent className="p-8">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-[#FF6900]/10 flex items-center justify-center mb-4">
                        <Truck className="w-8 h-8 text-[#FF6900]" />
                    </div>
                    <h2 className="font-raleway text-2xl font-semibold mb-2">{t("title")}</h2>
                    <p className="text-sm text-muted-foreground">
                        {t("desc")}
                    </p>
                </div>
                <form onSubmit={handleConnect}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel>{t("apiKey")}</FieldLabel>
                            <Input value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="Your Steadfast API Key" className="rounded-full" required />
                        </Field>
                        <Field>
                            <FieldLabel>{t("secretKey")}</FieldLabel>
                            <Input value={secretKey} onChange={e => setSecretKey(e.target.value)} placeholder="Your Steadfast Secret Key" className="rounded-full" type="password" required />
                        </Field>
                        <Field className="mt-4">
                            <PrimaryButton type="submit" btnText={loading ? "Connecting..." : t("connectBtn")} isDisable={loading} className="w-full *:w-full" />
                        </Field>
                        <Field>
                            <button type="button" onClick={onSkip} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2">
                                {t("skipBtn")}
                            </button>
                        </Field>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}

// 🚨 Step 4: Add First Product
export function ProductStep({ businessId, onNext, onSkip }: StepProps) {
    const t = useTranslations("Onboarding.product");
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("variants", JSON.stringify([{
                size: "Standard",
                price: Number(price),
                stock: Number(stock)
            }]));

            await api.post("/products", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "x-business-id": businessId
                }
            });
            toast.success("Product added!");
            onNext();
        } catch (error) {
            toast.error("Failed to add product.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-lg overflow-hidden bg-white/40 p-0 backdrop-blur-xl dark:bg-black/40 border-black/5 dark:border-white/10">
            <CardContent className="p-8">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mb-4">
                        <Package className="w-8 h-8 text-green-500" />
                    </div>
                    <h2 className="font-raleway text-2xl font-semibold mb-2">{t("title")}</h2>
                    <p className="text-sm text-muted-foreground">
                        {t("desc")}
                    </p>
                </div>
                <form onSubmit={handleCreate}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel>{t("name")}</FieldLabel>
                            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Premium Panjabi" className="rounded-full" required />
                        </Field>
                        <div className="grid grid-cols-2 gap-4">
                            <Field>
                                <FieldLabel>{t("price")}</FieldLabel>
                                <Input value={price} onChange={e => setPrice(e.target.value)} type="number" placeholder="1500" className="rounded-full" required />
                            </Field>
                            <Field>
                                <FieldLabel>{t("stock")}</FieldLabel>
                                <Input value={stock} onChange={e => setStock(e.target.value)} type="number" placeholder="10" className="rounded-full" required />
                            </Field>
                        </div>
                        <Field className="mt-4">
                            <PrimaryButton type="submit" btnText={loading ? "Adding..." : t("addBtn")} isDisable={loading} className="w-full *:w-full" />
                        </Field>
                        <Field>
                            <button type="button" onClick={onSkip} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2">
                                {t("skipBtn")}
                            </button>
                        </Field>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}

// 🚨 Step 5: Generate Order Form Link
export function FormLinkStep({ businessId, onNext }: Omit<StepProps, "onSkip">) {
    const t = useTranslations("Onboarding.formLink");
    const [loading, setLoading] = useState(false);
    const [formUrl, setFormUrl] = useState("");

    // 🚨 FIXED: Use useEffect, not useState, for side effects
    useEffect(() => {
        const generateLink = async () => {
            setLoading(true);
            try {
                const res = await api.post("/order-forms", {
                    name: "My Store",
                    description: "Order directly from my Facebook page!"
                }, {
                    headers: { "x-business-id": businessId }
                });
                const token = res.data.tokens[0]?.token;
                if (token) {
                    setFormUrl(getPublicOrderUrl(token));
                }
            } catch (error) {
                toast.error("Failed to generate link.");
            } finally {
                setLoading(false);
            }
        };
        void generateLink();
    }, [businessId]);

    const copyToClipboard = () => {
        void navigator.clipboard.writeText(formUrl);
        toast.success("Link copied to clipboard!");
    };

    return (
        <Card className="w-full max-w-lg overflow-hidden bg-white/40 p-0 backdrop-blur-xl dark:bg-black/40 border-black/5 dark:border-white/10">
            <CardContent className="p-8 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-[#FF6900]/10 flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10 text-[#FF6900]" />
                </div>
                <h2 className="font-raleway text-3xl font-semibold mb-2">{t("title")}</h2>
                <p className="text-sm text-muted-foreground mb-8">
                    {t("desc")}
                </p>

                {loading ? (
                    <div className="flex items-center gap-2 mb-8">
                        <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm">{t("generating")}</span>
                    </div>
                ) : formUrl ? (
                    <div className="w-full mb-8">
                        <div className="flex items-center gap-2 p-3 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/10 dark:border-white/10">
                            <Link2 className="w-4 h-4 text-muted-foreground shrink-0 ml-2" />
                            <input
                                type="text"
                                readOnly
                                value={formUrl}
                                className="flex-1 bg-transparent text-sm font-mono outline-none text-ellipsis"
                            />
                            <button
                                onClick={copyToClipboard}
                                className="p-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ) : null}

                <PrimaryButton
                    btnText={t("goToDashboard")}
                    onClick={onNext}
                    className="w-full *:w-full"
                />
            </CardContent>
        </Card>
    );
}