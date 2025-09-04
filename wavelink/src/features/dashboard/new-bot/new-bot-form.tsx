"use client";

import { Loader2 } from "lucide-react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { useDashboardStore } from "../store";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { createBot } from "./action";
import { newBotValidator, NewBotValidator } from "./new-bot-validator";

export const NewBotForm = () => {
  const form = useForm<NewBotValidator>({
    resolver: zodResolver(newBotValidator),
    defaultValues: {
      name: "",
      url: "",
    },
  });
  const { closeNewBotDialog } = useDashboardStore();
  const [isPending, startTransition] = useTransition();

  async function onSubmit(values: NewBotValidator) {
    startTransition(async () => {
      try {
        const response = await createBot(values);

        if (response.id) {
          toast.success("Bot Created");
          form.reset();
          closeNewBotDialog();
          return;
        } else {
          throw new Error("Failed to create bot");
        }
      } catch (error) {
        console.error(error);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="mb-4 space-y-4">
          <div className="space-y-3">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="name-1">Bot Name</FormLabel>
                  <FormControl>
                    <Input id="name-1" disabled={isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="space-y-3">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="base-url">Base URL</FormLabel>
                  <FormControl>
                    <Input id="base-url" disabled={isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit" disabled={isPending}>
            Create Bot
            {isPending && <Loader2 className="animate-spin" />}
          </Button>
        </div>
      </form>
    </Form>
  );
};
