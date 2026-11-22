"use client";
import { SkeletonButton, SkeletonText } from "@/components/Skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CourseLessonStatus } from "@/constants/CourseLessonStatus.constant";
import { formatPlural, formatPrice } from "@/lib/formatter";
import { sumArray } from "@/lib/sumArray";
import { cn } from "@/lib/utils";
import {
  useCheckUserAccessQuery,
  useGetProductByIdQuery,
} from "@/hooks/product.hook";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Home,
  LockKeyhole,
  PlayCircle,
  ShoppingBag,
  VideoIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import React, { Suspense, use } from "react";
import { useClientSession } from "@/hooks/useClientSession";
import { isAdminRole } from "@/constants/UserRole.constant";

const ProductPage = ({
  params,
}: {
  params: Promise<{ productId: string }>;
}) => {
  const { productId } = use(params);
  const { data: product, isLoading } = useGetProductByIdQuery(productId);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (product.success === false) {
    return notFound();
  }

  const coursesCount = product.data?.courseProducts.length;
  const lessonsCount = sumArray(
    product.data?.courseProducts ?? [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (course: any) =>
      sumArray(
        course.course?.sections ?? [],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (s: any) => s.lessons?.length ?? 0,
      ),
  );

  return (
    <div className="page-shell select-none">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 overflow-hidden text-sm text-muted-foreground"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-1.5 hover:text-primary"
        >
          <Home className="size-4" aria-hidden="true" />
          <span>Home</span>
        </Link>
        <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        <span
          className="truncate font-medium text-foreground"
          aria-current="page"
        >
          {product.data?.name}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="min-w-0">
          <section>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge variant="secondary">Online course</Badge>
            </div>
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {product.data?.name}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {product.data?.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground">
              <span className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                {formatPlural(
                  coursesCount,
                  { singular: "course", plural: "courses" },
                  { includeCount: true },
                )}
              </span>
              <span className="flex items-center gap-2">
                <PlayCircle className="size-4 text-primary" />
                {formatPlural(
                  lessonsCount,
                  { singular: "lesson", plural: "lessons" },
                  { includeCount: true },
                )}
              </span>
              <span className="flex items-center gap-2">
                <Clock3 className="size-4 text-primary" />
                Self-paced
              </span>
            </div>
          </section>

          {/* Mobile purchase card */}
          <div className="mt-8 lg:hidden">
            <PurchaseCard
              product={product.data}
              lessonsCount={lessonsCount}
              coursesCount={coursesCount}
            />
          </div>

          <section className="mt-10">
        <div className="mb-5">
          <h2 className="text-2xl font-bold tracking-tight">
            Course curriculum
          </h2>
          <p className="mt-1 text-muted-foreground">
            Explore every section and lesson. Preview lessons are free to watch.
          </p>
        </div>
        <div
          className="grid items-start gap-6"
        >
          {product.data?.courseProducts.map(
            (courseProduct: {
              course: {
                id: string;
                name: string;
                sections: {
                  id: string;
                  name: string;
                  lessons: {
                    id: string;
                    name: string;
                    status: CourseLessonStatus;
                  }[];
                }[];
              };
            }) => (
              <Card
                key={courseProduct.course.id}
                className="overflow-hidden border-border/80"
              >
                <CardHeader className="border-b bg-muted/30 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <BookOpen className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold leading-snug">
                        {courseProduct.course?.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatPlural(
                          courseProduct.course.sections.length,
                          {
                            singular: "section",
                            plural: "sections",
                          },
                          {
                            includeCount: true,
                          },
                        )}
                        {" • "}
                        {formatPlural(
                          sumArray(
                            courseProduct.course.sections,
                            (section) => section.lessons.length,
                          ) ?? 0,
                          {
                            singular: "lesson",
                            plural: "lessons",
                          },
                          {
                            includeCount: true,
                          },
                        )}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-5">
                  <Accordion type="multiple" className="w-full">
                    {courseProduct.course.sections.map((section) => (
                      <AccordionItem
                        key={section.id}
                        value={section.id}
                        className="border-border/70 last:border-b-0"
                      >
                        <AccordionTrigger className="gap-3 py-4 hover:no-underline">
                          <div className="flex min-w-0 flex-grow flex-col text-left">
                            <span className="font-semibold leading-snug">
                              {section.name}
                            </span>
                            <span className="mt-0.5 text-xs text-muted-foreground">
                              {formatPlural(
                                section.lessons.length ?? 0,
                                {
                                  singular: "lesson",
                                  plural: "lessons",
                                },
                                {
                                  includeCount: true,
                                },
                              )}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2 pb-4">
                          {section.lessons.map((lesson) => (
                            <LessonRow
                              key={lesson.id}
                              lesson={lesson}
                              courseId={courseProduct.course.id}
                            />
                          ))}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            ),
          )}
        </div>
      </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <PurchaseCard
              product={product.data}
              lessonsCount={lessonsCount}
              coursesCount={coursesCount}
            />
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ProductPage;

const PurchaseCard = ({
  product,
  lessonsCount,
  coursesCount,
}: {
  product: {
    id: string;
    name: string;
    imageUrl: string;
    priceInDollar: number;
    courseProducts: { course: { id: string } }[];
  };
  lessonsCount: number;
  coursesCount: number;
}) => (
  <Card className="overflow-hidden border-border/70 shadow-xl shadow-ink/5">
    <div className="relative aspect-video bg-muted">
      <Image
        src={product.imageUrl}
        fill
        priority
        alt={product.name}
        sizes="(min-width: 1024px) 380px, 100vw"
        className="object-cover"
      />
    </div>
    <CardContent className="space-y-5 p-6">
      <p className="text-3xl font-extrabold tracking-tight">
        {formatPrice(product.priceInDollar)}
      </p>
      <Suspense fallback={<SkeletonButton className="h-11 w-full" />}>
        <PurchaseButton
          productId={product.id}
          courseId={product.courseProducts[0]?.course.id}
        />
      </Suspense>
      <div>
        <p className="text-sm font-semibold">This purchase includes</p>
        <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
          {[
            formatPlural(
              coursesCount,
              { singular: "full course", plural: "full courses" },
              { includeCount: true },
            ),
            formatPlural(
              lessonsCount,
              { singular: "video lesson", plural: "video lessons" },
              { includeCount: true },
            ),
            "Quizzes and progress tracking",
            "Lifetime access",
            "Access on desktop and mobile",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <p className="flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
        <LockKeyhole className="size-3.5" />
        Secure checkout powered by Stripe
      </p>
    </CardContent>
  </Card>
);

const LessonRow = ({
  lesson,
  courseId,
}: {
  lesson: {
    id: string;
    name: string;
    status: CourseLessonStatus;
  };
  courseId: string;
}) => {
  const { session } = useClientSession();
  const isAdmin = isAdminRole(session?.role);
  const isPreview = lesson.status === CourseLessonStatus.preview;
  const canOpen = isPreview || isAdmin;
  const content = (
    <>
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg",
          canOpen
            ? "bg-primary/10 text-primary"
            : "bg-muted text-muted-foreground",
        )}
      >
        {canOpen ? (
          <VideoIcon className="size-4" />
        ) : (
          <LockKeyhole className="size-4" />
        )}
      </div>
      <span className="min-w-0 flex-1 leading-snug">{lesson.name}</span>
      {canOpen && (
        <Badge variant="secondary" className="shrink-0">
          {isAdmin && !isPreview ? "Admin access" : "Preview"}
        </Badge>
      )}
    </>
  );

  if (canOpen) {
    return (
      <Link
        href={`/courses/${courseId}/lessons/${lesson.id}`}
        className="flex items-center gap-3 rounded-xl bg-primary/5 px-3 py-2.5 text-sm font-medium hover:bg-primary/10 hover:text-primary"
        target="_blank"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground">
      {content}
    </div>
  );
};

const PurchaseButton = ({
  productId,
  courseId,
}: {
  productId: string;
  courseId?: string;
}) => {
  const { session, isReady } = useClientSession();
  const { data: userAccess, isLoading } = useCheckUserAccessQuery(productId);
  const isAdmin = isAdminRole(session?.role);

  if (isLoading || !isReady) {
    return <SkeletonButton className="w-28 h-12" />;
  }

  if (isAdmin) {
    return (
      <Button size="lg" className="w-full" asChild disabled={!courseId}>
        <Link href={courseId ? `/courses/${courseId}` : "/admin/courses"}>
          <BookOpen />
          Open course content
        </Link>
      </Button>
    );
  }

  if (!isLoading && userAccess?.success === false) {
    return (
      <Button size="lg" className="w-full" asChild>
        <Link
          href={`/sign-in?redirect=${encodeURIComponent(`/products/${productId}`)}`}
        >
          Sign in to enroll
        </Link>
      </Button>
    );
  }

  return (
    <>
      {userAccess?.data.hasAccess ? (
        <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-semibold text-success">
          <CheckCircle2 className="size-5" />
          You already own this product
        </div>
      ) : (
        <Button size="lg" className="h-12 w-full text-base" asChild>
          <Link href={`/products/${productId}/purchase`} target="_blank">
            <ShoppingBag />
            Enroll now
          </Link>
        </Button>
      )}
    </>
  );
};

const ProductDetailSkeleton = () => {
  return (
    <div className="page-shell w-full select-none">
      <SkeletonText className="mb-6 h-4 w-48" />
      <div className="surface-panel grid overflow-hidden lg:grid-cols-2">
        <div className="space-y-4 p-6 sm:p-10">
          <SkeletonText className="h-6 w-32" />
          <SkeletonText className="h-10 w-2/3" />
          <div className="space-y-2">
            <SkeletonText className="h-4 w-full" />
            <SkeletonText className="h-4 w-3/4" />
          </div>
          <div className="flex gap-3">
            <SkeletonText className="h-8 w-24 rounded-full" />
            <SkeletonText className="h-8 w-24 rounded-full" />
          </div>
          <SkeletonButton className="h-11 w-36" />
        </div>
        <SkeletonText className="aspect-video h-full w-full rounded-none" />
      </div>
      <div className="mt-8">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-2 border-b">
            <SkeletonText className="h-6 w-48" />
            <SkeletonText className="h-4 w-32" />
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="space-y-2 border-b pb-4">
                <SkeletonText className="h-5 w-2/3" />
                <SkeletonText className="h-3 w-20" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
