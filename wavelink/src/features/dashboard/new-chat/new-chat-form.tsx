"use client";

import { Loader2 } from "lucide-react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { useRouter } from "next/navigation";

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

import { createChat } from "./action";
import { newChatvalidator, NewChatValidator } from "./new-chat-validator";

export const NewChatForm = () => {
  const form = useForm<NewChatValidator>({
    resolver: zodResolver(newChatvalidator),
    defaultValues: {
      name: "",
    },
  });
  const { selectedBot, closeNewChatDialog } = useDashboardStore();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  async function onSubmit(values: NewChatValidator) {
    startTransition(async () => {
      try {
        if (!selectedBot || !selectedBot.id) {
          throw new Error("No bot selected");
        }

        const data = {
          ...values,
          botId: selectedBot.id,
        };

        const response = await createChat(data);

        if (response.id) {
          toast.success("Chat Created");
          form.reset();
          closeNewChatDialog();
          router.push(`/chats/${response.id}`);
          return;
        } else {
          throw new Error("Failed to create chat");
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
                  <FormLabel htmlFor="name-1">Chat Name</FormLabel>
                  <FormControl>
                    <Input
                      id="name-1"
                      disabled={!selectedBot || isPending}
                      {...field}
                    />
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
          <Button type="submit" disabled={!selectedBot || isPending}>
            Create Chat
            {isPending && <Loader2 className="animate-spin" />}
          </Button>
        </div>
      </form>
    </Form>
  );
};
