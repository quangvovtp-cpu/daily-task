import { useState, useEffect } from "react";
import { useLang } from "../../store/useLang";

export default function UserInspector() {
  const t = useLang((s: any) => s.t);
  const [loading, setLoading] = useState(true);
  const [shown, setShown] = useState<any[]>([]);

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <h3 className="font-semibold mb-3">{t("ad_inspect")}</h3>
      {!shown.length && (
        <p className="text-xs text-gray-400 py-3">
          {loading ? t("ad_loading") : t("ad_empty_rows")}
        </p>
      )}
    </div>
  );
}
