import React from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import { formatPrice } from "@/lib/formatter";
import Link from "next/link";
import { ArrowRight, Infinity as InfinityIcon, PlayCircle } from "lucide-react";

const ProductCard = ({
  id,
  name,
  description,
  imageUrl,
  priceInDollar,
}: {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  priceInDollar: number;
}) => {
  return (
    <Link
      href={`/products/${id}`}
      className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="flex h-full w-full flex-col overflow-hidden border-border/70 bg-card transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/25 group-hover:shadow-xl group-hover:shadow-primary/10">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="absolute left-3 top-3 rounded-md bg-background/95 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground shadow-sm backdrop-blur">
            Course
          </span>
        </div>

        <CardHeader className="space-y-2 p-5 pb-3">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {name}
          </h3>
          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </CardHeader>

        <CardContent className="px-5 pb-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <PlayCircle className="size-3.5 text-primary" />
              Video lessons
            </span>
            <span className="flex items-center gap-1.5">
              <InfinityIcon className="size-3.5 text-primary" />
              Lifetime access
            </span>
          </div>
        </CardContent>

        <CardFooter className="mt-auto flex items-center justify-between border-t border-border/70 px-5 py-4">
          <span className="text-xl font-bold tracking-tight text-foreground">
            {formatPrice(priceInDollar)}
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold text-primary">
            View course
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ProductCard;

export const ProductSkeleton = () => {
  return (
    <Card className="flex w-full flex-col overflow-hidden">
      <div className="skeleton-shimmer aspect-[16/10] w-full" />
      <CardHeader className="space-y-3 p-5 pb-3">
        <div className="skeleton-shimmer h-5 w-3/4 rounded" />
        <div className="skeleton-shimmer h-4 w-full rounded" />
        <div className="skeleton-shimmer h-4 w-2/3 rounded" />
      </CardHeader>
      <CardContent className="px-5 pb-4">
        <div className="skeleton-shimmer h-3 w-40 rounded" />
      </CardContent>
      <CardFooter className="mt-auto flex justify-between border-t px-5 py-4">
        <div className="skeleton-shimmer h-6 w-16 rounded" />
        <div className="skeleton-shimmer h-5 w-24 rounded" />
      </CardFooter>
    </Card>
  );
};
