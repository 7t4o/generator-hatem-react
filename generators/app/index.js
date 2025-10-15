const Generator = require("yeoman-generator");
const fs = require("fs"); // سنستخدمه فقط لإنشاء المجلدات

module.exports = class extends Generator {
  async prompting() {
    this.answers = await this.prompt([
      {
        type: "list",
        name: "language",
        message: "Which language do you want to use?",
        choices: ["JavaScript", "TypeScript"],
        default: "JavaScript"
      }
    ]);
  }

  writing() {
    const { language } = this.answers;
    const isTypeScript = language === "TypeScript";
    const templateExtension = isTypeScript ? "tsx" : "jsx";

    // الخطوة 1: إنشاء مشروع React باستخدام Vite (أسرع وأحدث)
    this.log("🚀 Step 1/5: Creating React + Vite project...");
    const viteTemplate = isTypeScript ? "react-ts" : "react";
    // الأمر: npm create vite@latest . -- --template react-ts
    this.spawnCommandSync("npm", [
      "create",
      "vite@latest",
      ".", // إنشاء المشروع في المجلد الحالي
      "--", // فاصل لتمرير الوسائط التالية إلى Vite
      "--template",
      viteTemplate
    ]);

    // الخطوة 2: تثبيت جميع الحزم مرة واحدة (أكثر كفاءة)
    this.log("📦 Step 2/5: Installing dependencies...");
    // أولاً، تثبيت الحزم الأساسية التي أنشأها Vite
    this.spawnCommandSync("npm", ["install"]);

    // ثانياً، تثبيت حزم Tailwind و Router في عملية واحدة
    const devDependencies = ["tailwindcss", "postcss", "autoprefixer"];
    const dependencies = ["react-router-dom", "react-icons"];
    this.npmInstall(devDependencies, { "save-dev": true });
    this.npmInstall(dependencies);

    // الخطوة 3: تهيئة Tailwind CSS وإنشاء ملفات الإعدادات
    this.log("🎨 Step 3/5: Initializing Tailwind CSS...");
    this.spawnCommandSync("npx", ["tailwindcss", "init", "-p"]);

    // نسخ وتعديل ملفات الإعدادات باستخدام القوالب (الطريقة الصحيحة)
    this.fs.copyTpl(
      this.templatePath("_tailwind.config.js"),
      this.destinationPath("tailwind.config.js")
    );
    this.fs.copyTpl(
      this.templatePath("_index.css"),
      this.destinationPath("src/index.css")
    );

    // الخطوة 4: تنظيف المشروع وإضافة هيكلة جديدة
    this.log("🧹 Step 4/5: Cleaning up project and creating structure...");
    // حذف الملفات التي لا نحتاجها من قالب Vite
    this.fs.delete(this.destinationPath("src/App.css"));
    this.fs.delete(this.destinationPath("src/assets/react.svg"));

    // استبدال App.jsx/tsx بملف بسيط جاهز
    this.fs.copyTpl(
      this.templatePath(`_App.${templateExtension}`),
      this.destinationPath(`src/App.${templateExtension}`)
    );

    // إنشاء المجلدات الجديدة
    fs.mkdirSync(this.destinationPath("public/Images"), { recursive: true });
    fs.mkdirSync(this.destinationPath("src/components"), { recursive: true });

    // الخطوة 5: الانتهاء
    this.log("✅ Step 5/5: Setup complete!");
    this.log("🎉 Your modern React + Tailwind project is ready!");
    this.log("👉 To start, run: npm run dev");
  }
};
