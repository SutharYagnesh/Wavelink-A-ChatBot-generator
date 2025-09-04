import db from "./client";
import { BotStatus } from "@/db/generated/client";

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clear existing data in correct order (due to foreign key constraints)
  console.log("🧹 Clearing existing data...");
  await db.interaction.deleteMany({});
  await db.chat.deleteMany({});
  await db.bot.deleteMany({});
  await db.session.deleteMany({});
  await db.account.deleteMany({});
  await db.verification.deleteMany({});
  await db.user.deleteMany({});

  // Create Users
  console.log("👥 Creating users...");
  const users = await Promise.all([
    db.user.create({
      data: {
        id: "user_1",
        name: "John Doe",
        email: "john.doe@example.com",
        emailVerified: true,
        image: "https://avatars.githubusercontent.com/u/1?v=4",
        createdAt: new Date("2024-01-15T10:00:00Z"),
        updatedAt: new Date("2024-01-15T10:00:00Z"),
      },
    }),
    db.user.create({
      data: {
        id: "user_2",
        name: "Jane Smith",
        email: "jane.smith@example.com",
        emailVerified: true,
        image: "https://avatars.githubusercontent.com/u/2?v=4",
        createdAt: new Date("2024-01-10T08:30:00Z"),
        updatedAt: new Date("2024-01-10T08:30:00Z"),
      },
    }),
    db.user.create({
      data: {
        id: "user_3",
        name: "Alice Johnson",
        email: "alice.johnson@example.com",
        emailVerified: false,
        image: null,
        createdAt: new Date("2024-02-01T14:20:00Z"),
        updatedAt: new Date("2024-02-01T14:20:00Z"),
      },
    }),
    db.user.create({
      data: {
        id: "user_4",
        name: "Bob Wilson",
        email: "bob.wilson@example.com",
        emailVerified: true,
        image: "https://avatars.githubusercontent.com/u/4?v=4",
        createdAt: new Date("2024-01-20T16:45:00Z"),
        updatedAt: new Date("2024-01-20T16:45:00Z"),
      },
    }),
  ]);

  // Create Bots with different statuses
  console.log("🤖 Creating bots...");
  const bots = await Promise.all([
    // John's bots
    db.bot.create({
      data: {
        name: "Customer Support Bot",
        url: "https://example.com/docs/customer-support",
        status: BotStatus.GENERATED,
        userId: users[0].id,
        createdAt: new Date("2024-01-16T09:00:00Z"),
        updatedAt: new Date("2024-01-17T15:30:00Z"),
      },
    }),
    db.bot.create({
      data: {
        name: "FAQ Assistant",
        url: "https://example.com/faq",
        status: BotStatus.GENERATED,
        userId: users[0].id,
        createdAt: new Date("2024-01-18T11:20:00Z"),
        updatedAt: new Date("2024-01-19T09:45:00Z"),
      },
    }),
    // Jane's bots
    db.bot.create({
      data: {
        name: "Product Guide Bot",
        url: "https://mystore.com/products",
        status: BotStatus.PENDING,
        userId: users[1].id,
        createdAt: new Date("2024-01-12T13:15:00Z"),
        updatedAt: new Date("2024-01-12T13:15:00Z"),
      },
    }),
    db.bot.create({
      data: {
        name: "Technical Documentation Bot",
        url: "https://docs.techcompany.com",
        status: BotStatus.FAILED,
        userId: users[1].id,
        createdAt: new Date("2024-01-11T10:00:00Z"),
        updatedAt: new Date("2024-01-11T12:30:00Z"),
      },
    }),
    // Alice's bot
    db.bot.create({
      data: {
        name: "Learning Assistant",
        url: "https://education.com/courses",
        status: BotStatus.GENERATED,
        userId: users[2].id,
        createdAt: new Date("2024-02-02T10:30:00Z"),
        updatedAt: new Date("2024-02-03T14:20:00Z"),
      },
    }),
    // Bob's bot
    db.bot.create({
      data: {
        name: "Recipe Helper",
        url: "https://recipes.com/all",
        status: BotStatus.GENERATED,
        userId: users[3].id,
        createdAt: new Date("2024-01-22T08:00:00Z"),
        updatedAt: new Date("2024-01-23T10:15:00Z"),
      },
    }),
  ]);

  // Create Chats (only for GENERATED bots)
  console.log("💬 Creating chat sessions...");
  const generatedBots = bots.filter(
    (bot) => bot.status === BotStatus.GENERATED,
  );
  const chats = await Promise.all([
    // Customer Support Bot chats
    db.chat.create({
      data: {
        name: "Password Reset Help",
        botId: generatedBots[0].id,
        createdAt: new Date("2024-01-17T09:30:00Z"),
      },
    }),
    db.chat.create({
      data: {
        name: "Subscription Cancellation",
        botId: generatedBots[0].id,
        createdAt: new Date("2024-01-17T14:20:00Z"),
      },
    }),
    // FAQ Assistant chat
    db.chat.create({
      data: {
        name: "Business Hours Inquiry",
        botId: generatedBots[1].id,
        createdAt: new Date("2024-01-19T11:00:00Z"),
      },
    }),
    // Learning Assistant chats
    db.chat.create({
      data: {
        name: "Course Enrollment Guide",
        botId: generatedBots[2].id,
        createdAt: new Date("2024-02-03T15:00:00Z"),
      },
    }),
    db.chat.create({
      data: {
        name: "Certificate Information",
        botId: generatedBots[2].id,
        createdAt: new Date("2024-02-04T09:15:00Z"),
      },
    }),
    // Recipe Helper chat
    db.chat.create({
      data: {
        name: "Chicken & Broccoli Recipe",
        botId: generatedBots[3].id,
        createdAt: new Date("2024-01-23T12:30:00Z"),
      },
    }),
  ]);

  // Create Interactions
  console.log("🗨️ Creating interactions...");

  // Customer Support Bot - Chat 1
  await Promise.all([
    db.interaction.create({
      data: {
        query: "How do I reset my password?",
        response:
          "To reset your password, please follow these steps:\n1. Go to the login page\n2. Click on 'Forgot Password'\n3. Enter your email address\n4. Check your email for reset instructions\n5. Follow the link in the email to create a new password",
        chatId: chats[0].id,
        createdAt: new Date("2024-01-17T09:31:00Z"),
      },
    }),
    db.interaction.create({
      data: {
        query: "Thank you! What if I don't receive the email?",
        response:
          "If you don't receive the password reset email, please check:\n1. Your spam/junk folder\n2. Make sure you entered the correct email address\n3. Wait up to 10 minutes for delivery\n\nIf you still don't receive it, please contact our support team at support@example.com or call 1-800-SUPPORT.",
        chatId: chats[0].id,
        createdAt: new Date("2024-01-17T09:33:00Z"),
      },
    }),
  ]);

  // Customer Support Bot - Chat 2
  await Promise.all([
    db.interaction.create({
      data: {
        query: "How can I cancel my subscription?",
        response:
          "You can cancel your subscription in several ways:\n\n**Online:**\n1. Log into your account\n2. Go to 'Billing & Subscriptions'\n3. Click 'Cancel Subscription'\n4. Follow the prompts\n\n**By Phone:**\nCall our customer service at 1-800-SUPPORT\n\n**By Email:**\nSend a cancellation request to billing@example.com\n\nNote: Cancellations take effect at the end of your current billing period.",
        chatId: chats[1].id,
        createdAt: new Date("2024-01-17T14:21:00Z"),
      },
    }),
    db.interaction.create({
      data: {
        query: "Will I get a refund?",
        response:
          "Refund eligibility depends on when you cancel:\n\n• **Within 30 days:** Full refund available\n• **After 30 days:** Prorated refund for unused time\n• **Free trial cancellation:** No charges applied\n\nRefunds are typically processed within 3-5 business days. You'll receive a confirmation email once the refund is initiated.",
        chatId: chats[1].id,
        createdAt: new Date("2024-01-17T14:23:00Z"),
      },
    }),
  ]);

  // FAQ Assistant chat
  await Promise.all([
    db.interaction.create({
      data: {
        query: "What are your business hours?",
        response:
          "Our business hours are:\n\n**Monday - Friday:** 9:00 AM - 6:00 PM EST\n**Saturday:** 10:00 AM - 4:00 PM EST\n**Sunday:** Closed\n\n**Holiday Hours:** We're closed on major holidays. Check our website for specific holiday schedules.\n\n**24/7 Support:** For urgent technical issues, use our online chat or submit a support ticket anytime.",
        chatId: chats[2].id,
        createdAt: new Date("2024-01-19T11:01:00Z"),
      },
    }),
  ]);

  // Learning Assistant - Chat 1
  await Promise.all([
    db.interaction.create({
      data: {
        query: "How do I enroll in a course?",
        response:
          "To enroll in a course, follow these simple steps:\n\n1. **Browse Courses:** Visit our course catalog\n2. **Select Course:** Click on the course you're interested in\n3. **Review Details:** Check prerequisites, duration, and syllabus\n4. **Enroll:** Click the 'Enroll Now' button\n5. **Payment:** Complete the payment process\n6. **Access:** You'll receive immediate access to course materials\n\n**Need Help?** Our academic advisors are available to help you choose the right course for your goals.",
        chatId: chats[3].id,
        createdAt: new Date("2024-02-03T15:01:00Z"),
      },
    }),
    db.interaction.create({
      data: {
        query: "Are there any prerequisites for the JavaScript course?",
        response:
          "For our JavaScript Fundamentals course:\n\n**Required Prerequisites:**\n• Basic computer literacy\n• Understanding of how to use a web browser\n• No prior programming experience needed!\n\n**Recommended (but not required):**\n• Basic HTML/CSS knowledge (helpful but we cover basics)\n• Familiarity with text editors\n\n**What You'll Need:**\n• Computer with internet access\n• Modern web browser (Chrome, Firefox, Safari, or Edge)\n• Text editor (we'll help you set up VS Code)\n\nThis course is designed for complete beginners, so don't worry if you're new to programming!",
        chatId: chats[3].id,
        createdAt: new Date("2024-02-03T15:03:00Z"),
      },
    }),
  ]);

  // Learning Assistant - Chat 2
  await Promise.all([
    db.interaction.create({
      data: {
        query: "Do you offer certificates upon completion?",
        response:
          "Yes! We offer several types of certificates:\n\n**Certificate of Completion:**\n• Available for all courses\n• Awarded upon completing 100% of course materials\n• Includes course name, completion date, and your name\n• Downloadable PDF format\n\n**Verified Certificates:**\n• Available for premium courses\n• Includes identity verification\n• Shareable on LinkedIn and other platforms\n• Industry-recognized credentials\n\n**Specialization Certificates:**\n• Complete a series of related courses\n• More comprehensive credential\n• Includes capstone project\n\nAll certificates are free with course enrollment!",
        chatId: chats[4].id,
        createdAt: new Date("2024-02-04T09:16:00Z"),
      },
    }),
  ]);

  // Recipe Helper chat
  await Promise.all([
    db.interaction.create({
      data: {
        query: "I have chicken, broccoli, and rice. What can I make?",
        response:
          "Great ingredients! Here are some delicious options:\n\n**🍚 Chicken and Broccoli Stir-Fry:**\n• Cook rice separately\n• Stir-fry chicken pieces until golden\n• Add broccoli and cook until tender-crisp\n• Season with soy sauce, garlic, and ginger\n• Serve over rice\n\n**🥘 One-Pan Chicken and Rice:**\n• Brown chicken in a large pan\n• Add rice, broth, and seasonings\n• Top with broccoli in the last 10 minutes\n• Let rice absorb liquid completely\n\n**🍲 Chicken Broccoli Casserole:**\n• Layer cooked rice, chicken, and broccoli\n• Top with cheese sauce or cream soup\n• Bake until bubbly and golden\n\nWould you like a detailed recipe for any of these?",
        chatId: chats[5].id,
        createdAt: new Date("2024-01-23T12:31:00Z"),
      },
    }),
    db.interaction.create({
      data: {
        query: "Can you give me the detailed stir-fry recipe?",
        response:
          "# 🥢 Chicken and Broccoli Stir-Fry\n\n**Prep Time:** 15 minutes | **Cook Time:** 15 minutes | **Serves:** 4\n\n## Ingredients:\n• 1 lb chicken breast, cut into bite-sized pieces\n• 3 cups broccoli florets\n• 2 cups cooked jasmine rice\n• 2 tbsp vegetable oil\n• 3 cloves garlic, minced\n• 1 tbsp fresh ginger, grated\n• 3 tbsp soy sauce\n• 1 tbsp oyster sauce (optional)\n• 1 tsp sesame oil\n• Salt and pepper to taste\n\n## Instructions:\n1. **Prep:** Cook rice according to package directions\n2. **Season:** Season chicken with salt and pepper\n3. **Cook Chicken:** Heat 1 tbsp oil in large wok/pan over high heat. Cook chicken 5-6 minutes until golden. Remove and set aside.\n4. **Cook Broccoli:** Add remaining oil. Stir-fry broccoli 3-4 minutes until bright green and tender-crisp\n5. **Combine:** Return chicken to pan. Add garlic and ginger, cook 30 seconds\n6. **Sauce:** Add soy sauce, oyster sauce, and sesame oil. Toss everything together\n7. **Serve:** Serve immediately over hot rice\n\n**Pro Tip:** Don't overcook the broccoli - it should still have a slight crunch!",
        chatId: chats[5].id,
        createdAt: new Date("2024-01-23T12:33:00Z"),
      },
    }),
  ]);

  // Display summary
  console.log("\n📊 Seeding Summary:");
  console.log(`✅ Users created: ${users.length}`);
  console.log(`✅ Bots created: ${bots.length}`);
  console.log(
    `   • Generated: ${bots.filter((b) => b.status === BotStatus.GENERATED).length}`,
  );
  console.log(
    `   • Pending: ${bots.filter((b) => b.status === BotStatus.PENDING).length}`,
  );
  console.log(
    `   • Failed: ${bots.filter((b) => b.status === BotStatus.FAILED).length}`,
  );
  console.log(`✅ Chats created: ${chats.length}`);
  console.log(`✅ Interactions created: ${await db.interaction.count()}`);

  console.log("\n🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
