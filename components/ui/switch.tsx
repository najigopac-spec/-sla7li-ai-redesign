"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";

/* مفتاح shadcn القياسيّ على @radix-ui/react-switch. الفرقُ الوحيد: الإبهامُ يتحرّكُ بهامشٍ منطقيّ
   (ms = margin-inline-start) بدل translate-x، فيبقى داخلَ المسارِ في RTL وLTR وفي قسمٍ بـdir مختلف.
   إعادةُ ضبطِ النموذج (reset) لا تحرّكُ المفتاح؛ إن كان النموذجُ يُعادُ ضبطُه برمجيًّا فاستعملْ checked متحكَّمًا به.
   حقلُ Radix المخفيُّ (input بعد الزرّ بتحويلٍ فيزيائيّ) بلا حجمٍ ولا تحويل: لا يُزيحُ الصفحةَ في أيِّ تخطيطٍ أو اتّجاه. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "[&+input[type=checkbox][aria-hidden=true][style*='translateX(-100%)']]:size-0! [&+input[type=checkbox][aria-hidden=true][style*='translateX(-100%)']]:transform-none! peer data-[state=checked]:bg-primary data-[state=unchecked]:bg-input focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80 inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="bg-background dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none block size-4 rounded-full ring-0 transition-[margin] data-[state=checked]:ms-[calc(100%-1rem)] data-[state=unchecked]:ms-0"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
