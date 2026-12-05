const { Bot, InputFile } = require("grammy");
const path = require("path");
const products = require("./prodacts/prodakt.js");

const TOKEN = process.env.BOT_TOKEN || "8922588395:AAGcp5mDnz3ysz77O5HrxrGAcalCJ4xLdYA";
const bot = new Bot(TOKEN);

function makeCaption(code, p) {
  return (
    `🛍 ${p.name}\n` +
    `🔖 Kod: ${code}\n` +
    `💰 Narxi: ${p.price}\n` +
    `📏 O'lchamlar: ${p.sizes}\n` +
    `🎨 Ranglar: ${p.colors}`
  );
}

bot.command("start", (ctx) => ctx.reply("Salom! Kiyim kodini yuboring."));

bot.on("message:text", async (ctx) => {
  const code = ctx.message.text.replace(/[\s\/]/g, "");
  const p = products[code];

  if (!p) {
    return ctx.reply("❌ Bunday kod topilmadi.");
  }

  const caption = makeCaption(code, p);

  // Rasm/video yo'q bo'lsa, faqat matn
  if (!p.media) {
    return ctx.reply(caption);
  }

  try {
    const isUrl = p.media.startsWith("http");
    const source = isUrl
      ? p.media
      : new InputFile(path.join(__dirname, "media", p.media));
    const ext = p.media.split(".").pop().toLowerCase();

    if (["mp4", "mov"].includes(ext)) {
      await ctx.replyWithVideo(source, { caption });
    } else {
      await ctx.replyWithPhoto(source, { caption });
    }
  } catch (err) {
    console.error("Media xatosi:", err.message);
    await ctx.reply(caption); // fayl topilmasa ham ma'lumot chiqadi
  }
});

bot.catch((err) => console.error("Xato:", err.message));

bot.start();
console.log("Bot ishga tushdi");