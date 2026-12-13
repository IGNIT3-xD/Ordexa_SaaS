import {
    useMutation,
    useQueries,
    useQuery,
    useQueryClient,
    type QueryClient,
} from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { toast } from "sonner"

import { api } from "@/lib/axios"

export interface ProductImage {
    id: string
    productId: string
    url: string
    publicId: string
    isPrimary: boolean
    createdAt: string
}

export interface ProductVariant {
    id: string
    productId: string
    businessId: string
    sku: string | null
    size: string | null
    color: string | null
    price: string | number
    stock: number
    isDeleted: boolean
    createdAt: string
    updatedAt: string
}

export interface ProductListItem {
    id: string
    businessId: string
    name: string
    description: string | null
    status: "ACTIVE" | "ARCHIVED"
    isDeleted: boolean
    createdAt: string
    updatedAt: string
    images: ProductImage[]
    variants: Pick<ProductVariant, "stock">[]
}

export interface ProductDetail {
    id: string
    businessId: string
    name: string
    description: string | null
    status: "ACTIVE" | "ARCHIVED"
    isDeleted: boolean
    createdAt: string
    updatedAt: string
    images: ProductImage[]
    variants: ProductVariant[]
}

export interface VariantInput {
    sku?: string
    size?: string
    color?: string
    price: number
    stock: number
}

export interface VariantUpdateInput {
    sku?: string
    size?: string
    color?: string
    price: number
}

interface CreateProductInput {
    name: string
    description?: string
    variants: VariantInput[]
    images?: File[]
}

interface UpdateProductInput {
    productId: string
    data: {
        name?: string
        description?: string
        status?: "ACTIVE" | "ARCHIVED"
    }
}

const productKeys = {
    list: (businessId?: string) => ["products", businessId ?? null] as const,
    detail: (businessId: string | undefined, productId: string) =>
        ["product", businessId ?? null, productId] as const,
}

const archiveKeys = {
    list: (businessId?: string) => ["products", businessId ?? null, "archive"] as const,
    detail: (businessId: string | undefined, productId: string) =>
        ["product", businessId ?? null, productId, "archive"] as const,
}

const businessHeader = (businessId?: string) =>
    businessId ? { headers: { "x-business-id": businessId } } : undefined

const invalidateProduct = (
    queryClient: QueryClient,
    businessId: string | undefined,
    productId?: string
) => {
    queryClient.invalidateQueries({ queryKey: ["products", businessId ?? null] })
    if (productId) {
        queryClient.invalidateQueries({
            queryKey: productKeys.detail(businessId, productId),
        })
    }
}

const invalidateAnalytics = (queryClient: QueryClient, businessId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["analytics", businessId ?? null] })
}

export const useProducts = (businessId?: string) =>
    useQuery({
        queryKey: productKeys.list(businessId),
        queryFn: async () => {
            const res = await api.get("/products", businessHeader(businessId))
            return res.data as ProductListItem[]
        },
    })

export const useProduct = (productId: string | null, businessId?: string) =>
    useQuery({
        queryKey: productKeys.detail(businessId, productId ?? "none"),
        queryFn: async () => {
            const res = await api.get(`/products/${productId}`, businessHeader(businessId))
            return res.data as ProductDetail
        },
        enabled: !!productId,
    })

export const useCreateProduct = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async (input: CreateProductInput) => {
            const formData = new FormData()
            formData.append("name", input.name)
            if (input.description) formData.append("description", input.description)
            formData.append("variants", JSON.stringify(input.variants))
            input.images?.forEach((file) => formData.append("images", file))

            const res = await api.post("/products", formData, {
                ...businessHeader(businessId),
                headers: {
                    ...businessHeader(businessId)?.headers,
                    "Content-Type": "multipart/form-data",
                },
            })
            return res.data as ProductDetail
        },
        onSuccess: () => {
            invalidateProduct(queryClient, businessId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastCreated"))
        },
    })
}

export const useUpdateProduct = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({ productId, data }: UpdateProductInput) => {
            const res = await api.patch(
                `/products/${productId}`,
                data,
                businessHeader(businessId)
            )
            return res.data as ProductDetail
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            toast.success(t("toastUpdated"))
        },
    })
}

export const useDeleteProduct = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async (productId: string) => {
            const res = await api.delete(`/products/${productId}`, businessHeader(businessId))
            return res.data
        },
        onSuccess: (_data, productId) => {
            invalidateProduct(queryClient, businessId, productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastDeleted"))
        },
    })
}

export const useAddVariant = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({ productId, data }: { productId: string; data: VariantInput }) => {
            const res = await api.post(
                `/products/${productId}/variants`,
                data,
                businessHeader(businessId)
            )
            return res.data as ProductVariant
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastVariantAdded"))
        },
    })
}

export const useUpdateVariant = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({
            variantId,
            data,
        }: {
            variantId: string
            productId: string
            data: VariantUpdateInput
        }) => {
            const res = await api.patch(
                `/products/variants/${variantId}`,
                data,
                businessHeader(businessId)
            )
            return res.data as ProductVariant
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastVariantUpdated"))
        },
    })
}

export const useDeleteVariant = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({ variantId }: { variantId: string; productId: string }) => {
            const res = await api.delete(
                `/products/variants/${variantId}`,
                businessHeader(businessId)
            )
            return res.data
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastVariantDeleted"))
        },
    })
}

export const useAdjustStock = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({
            variantId,
            quantity,
            reason,
        }: {
            variantId: string
            productId: string
            quantity: number
            reason: string
        }) => {
            const res = await api.patch(
                `/products/variants/${variantId}/stock`,
                { quantity, reason },
                businessHeader(businessId)
            )
            return res.data as ProductVariant
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastStockUpdated"))
        },
    })
}

export const useUploadProductImages = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({ productId, files }: { productId: string; files: File[] }) => {
            const formData = new FormData()
            files.forEach((file) => formData.append("images", file))

            const res = await api.post(`/products/${productId}/images`, formData, {
                ...businessHeader(businessId),
                headers: {
                    ...businessHeader(businessId)?.headers,
                    "Content-Type": "multipart/form-data",
                },
            })
            return res.data as ProductImage[]
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            toast.success(t("toastImagesUploaded"))
        },
    })
}

export const useSetPrimaryImage = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({
            productId,
            imageId,
        }: {
            productId: string
            imageId: string
        }) => {
            const res = await api.patch(
                `/products/${productId}/images/${imageId}`,
                { isPrimary: true },
                businessHeader(businessId)
            )
            return res.data as ProductImage
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            toast.success(t("toastPrimaryUpdated"))
        },
    })
}

export const useDeleteProductImage = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Products")

    return useMutation({
        mutationFn: async ({
            productId,
            imageId,
        }: {
            productId: string
            imageId: string
        }) => {
            const res = await api.delete(
                `/products/${productId}/images/${imageId}`,
                businessHeader(businessId)
            )
            return res.data
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            toast.success(t("toastImageDeleted"))
        },
    })
}


export interface ArchivedVariantEntry {
    variant: ProductVariant
    product: ProductDetail
}

// The archive needs deleted variants too. The list endpoint can include deleted
// rows but only exposes variant stock, so we fetch each product's full detail
// (with `includeDeleted=true`) and collect the soft-deleted variants.
export const useArchivedCatalog = (businessId?: string) => {
    const listQuery = useQuery({
        queryKey: archiveKeys.list(businessId),
        queryFn: async () => {
            const res = await api.get("/products", {
                ...businessHeader(businessId),
                params: { includeDeleted: true },
            })
            return res.data as ProductListItem[]
        },
    })

    const allProducts = listQuery.data ?? []

    const detailQueries = useQueries({
        queries: allProducts.map((product) => ({
            queryKey: archiveKeys.detail(businessId, product.id),
            queryFn: async () => {
                const res = await api.get(`/products/${product.id}`, {
                    ...businessHeader(businessId),
                    params: { includeDeleted: true },
                })
                return res.data as ProductDetail
            },
            staleTime: 30_000,
        })),
    })

    const details = detailQueries
        .map((query) => query.data)
        .filter((detail): detail is ProductDetail => !!detail)

    const archivedProducts = allProducts.filter((product) => product.isDeleted)
    const deletedVariants: ArchivedVariantEntry[] = details.flatMap((product) =>
        product.variants
            .filter((variant) => variant.isDeleted)
            .map((variant) => ({ variant, product }))
    )

    return {
        archivedProducts,
        deletedVariants,
        details,
        isLoading:
            listQuery.isLoading || detailQueries.some((query) => query.isLoading),
        isError: listQuery.isError,
        hasDetailError: detailQueries.some((query) => query.isError),
        refetch: listQuery.refetch,
        refetchDetails: () => detailQueries.forEach((query) => query.refetch()),
    }
}

export const useRestoreProduct = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Archive")

    return useMutation({
        mutationFn: async (productId: string) => {
            const res = await api.patch(
                `/products/${productId}/restore`,
                undefined,
                businessHeader(businessId)
            )
            return res.data as ProductDetail
        },
        onSuccess: (_data, productId) => {
            invalidateProduct(queryClient, businessId, productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastProductRestored"))
        },
    })
}

export const useRestoreVariant = (businessId?: string) => {
    const queryClient = useQueryClient()
    const t = useTranslations("Archive")

    return useMutation({
        mutationFn: async ({ variantId, productId }: { variantId: string; productId: string }) => {
            const res = await api.patch(
                `/products/variants/${variantId}/restore`,
                undefined,
                businessHeader(businessId)
            )
            return res.data as ProductVariant
        },
        onSuccess: (_data, variables) => {
            invalidateProduct(queryClient, businessId, variables.productId)
            invalidateAnalytics(queryClient, businessId)
            toast.success(t("toastVariantRestored"))
        },
    })
}
