"use client";
import LoadingSpinner from "@/components/LoadingSpinner";
import {
  useCheckUserAccessQuery,
  useGetProductByIdQuery,
} from "@/hooks/product.hook";
import { useGetUserProfileQuery } from "@/hooks/profile.hook";
import { notFound, redirect } from "next/navigation";
import React, { Suspense, use } from "react";
import StripeCheckoutForm from "@/features/product/StripeCheckoutForm";
import { useClientSession } from "@/hooks/useClientSession";
import { isAdminRole } from "@/constants/UserRole.constant";

const PurchasePage = ({
  params,
}: {
  params: Promise<{ productId: string }>;
}) => {
  return (
    <Suspense
      fallback={<PageLoader />}
    >
      <SuspendedComponent params={params} />
    </Suspense>
  );
};

export default PurchasePage;

const PageLoader = () => (
  <LoadingSpinner className="my-6 md:my-28 size-16 mx-auto" />
);

const SuspendedComponent = ({
  params,
}: {
  params: Promise<{ productId: string }>;
}) => {
  const { productId } = use(params);
  const { session, isReady } = useClientSession();

  const { data: userProfile, isLoading: isFetchingUserProfile } =
    useGetUserProfileQuery({});
  const { data: product, isLoading: isFetchingProduct } =
    useGetProductByIdQuery(productId);
  const { data: userAccess, isLoading: isFetchingAccess } =
    useCheckUserAccessQuery(productId);

  if (isReady && isAdminRole(session?.role)) {
    return redirect("/admin/courses");
  }

  if (isFetchingProduct || isFetchingUserProfile) return <PageLoader />;

  if (!product || product.success === false || !product.data) {
    return notFound();
  }

  if (!userProfile || userProfile.success === false) {
    return redirect(`/sign-in?redirect=/products/${productId}/purchase`);
  }

  // Wait for the access check so a user who already owns the course
  // doesn't briefly see the checkout form before being redirected.
  if (isFetchingAccess) return <PageLoader />;

  if (userAccess?.success && userAccess?.data?.hasAccess) {
    return redirect("/courses");
  }

  return (
    <div className="container my-5">
      <StripeCheckoutForm product={product.data} user={userProfile.data} />
    </div>
  );
};
