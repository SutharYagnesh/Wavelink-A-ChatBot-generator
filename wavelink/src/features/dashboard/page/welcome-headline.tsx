import { Skeleton } from "@/components/ui/skeleton";

import { getUser } from "@/auth/utils";

export const WelcomeHeadline = async () => {
  const user = await getUser();

  if (!user) {
    return null;
  }

  return (
    <h1 className="mt-6 text-3xl font-semibold tracking-tighter sm:text-4xl md:text-5xl md:font-bold">
      Welcome Back, {user.name}!
    </h1>
  );
};

export const WelcomeHeadlineSkeleton = () => {
  return <Skeleton className="h-12 w-3/4" />;
};
