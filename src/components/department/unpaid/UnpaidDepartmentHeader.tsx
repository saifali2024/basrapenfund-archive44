import { Button } from "@/components/ui/button";
import { Printer, Bell, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UnpaidDepartmentHeaderProps {
  onPrint: () => void;
  webhookUrl: string;
  setWebhookUrl: (url: string) => void;
  notificationType: string;
  setNotificationType: (type: string) => void;
}

export const UnpaidDepartmentHeader = ({ 
  onPrint, 
  webhookUrl, 
  setWebhookUrl,
  notificationType,
  setNotificationType
}: UnpaidDepartmentHeaderProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendNotification = async () => {
    if (!webhookUrl) {
      toast({
        title: "خطأ",
        description: "الرجاء إدخال رابط Zapier Webhook",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    console.log("إرسال تنبيه عبر Zapier webhook:", webhookUrl);

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          message: "تنبيه: هناك دوائر لم تسدد التوقيفات التقاعدية",
          notificationType: notificationType,
          triggered_from: window.location.origin,
        }),
      });

      toast({
        title: "تم إرسال التنبيه",
        description: `تم إرسال التنبيه بنجاح عبر ${
          notificationType === "whatsapp" ? "واتساب" : "البريد الإلكتروني"
        }`,
      });
    } catch (error) {
      console.error("خطأ في إرسال التنبيه:", error);
      toast({
        title: "خطأ",
        description: "فشل في إرسال التنبيه. الرجاء التحقق من الرابط والمحاولة مرة أخرى",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
      <div>
        <h2 className="text-2xl font-['Cairo'] font-bold">الدوائر غير المسددة</h2>
        <p className="text-muted-foreground">
          قائمة بالدوائر التي لم تسدد التوقيفات التقاعدية
        </p>
      </div>
      <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2 md:space-x-reverse">
        <Select
          value={notificationType}
          onValueChange={setNotificationType}
        >
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="اختر طريقة الإرسال" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="whatsapp">
              <div className="flex items-center">
                <MessageSquare className="w-4 h-4 ml-2" />
                واتساب
              </div>
            </SelectItem>
            <SelectItem value="email">
              <div className="flex items-center">
                <Mail className="w-4 h-4 ml-2" />
                بريد إلكتروني
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="url"
          placeholder="أدخل رابط Zapier Webhook"
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          className="w-full md:w-64"
          dir="ltr"
        />
        <Button 
          variant="default" 
          onClick={handleSendNotification}
          disabled={isLoading}
          className="w-full md:w-auto"
        >
          <Bell className="w-4 h-4 ml-2" />
          إرسال تنبيه
        </Button>
        <Button
          variant="outline"
          onClick={onPrint}
          className="w-full md:w-auto"
        >
          <Printer className="w-4 h-4 ml-2" />
          طباعة
        </Button>
      </div>
    </div>
  );
};