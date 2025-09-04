"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useTransition } from "react";
import { useForm } from "react-hook-form";

import { useDashboardStore } from "../store";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { updateBotName } from "./action";
import { editBotValidator, type EditBotValidator } from "./edit-bot-validator";

export const EditBotForm = () => {
  const { selectedBot, closeEditBotDialog } = useDashboardStore();
  const [isPending, startTransition] = useTransition();

  const defaultValues = useMemo(
    () => ({ botId: selectedBot?.id ?? "", name: selectedBot?.name ?? "" }),
    [selectedBot],
  );

  const form = useForm<EditBotValidator>({
    resolver: zodResolver(editBotValidator),
    values: defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  async function onSubmit(values: EditBotValidator) {
    startTransition(async () => {
      try {
        const response = await updateBotName(values);
        if (response.id) {
          toast.success("Bot updated");
          closeEditBotDialog();
          return;
        }
        throw new Error("Failed to update bot");
      } catch (error) {
        console.error(error);
        toast.error("Failed to update bot");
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
                  <FormLabel htmlFor="bot-name">Bot Name</FormLabel>
                  <FormControl>
                    <Input id="bot-name" disabled={isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={closeEditBotDialog}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending || !selectedBot}>
            Save Changes
            {isPending && <Loader2 className="animate-spin" />}
          </Button>
        </div>
      </form>
    </Form>
  );
};
