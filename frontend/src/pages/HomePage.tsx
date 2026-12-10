import {
    ArrowRight,
    BookOpen,
    Calendar,
    Download,
    FileText,
    GraduationCap,
    //   Mail,
    //   MapPin,
    Newspaper,
} from "lucide-react";
import { Link } from "react-router-dom";
import { usePublicRoutePrefetch } from "@/features/public/usePublicContent";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ContentSkeleton, ErrorState, LoadingState } from "@/components/common/StatusPanel";
// import { useEffectiveSchoolInfo } from "@/features/school/useSchoolData";
import { LABELS } from "@/utils/gujarati";

import { formatDate } from "@/utils/date";

import { useFeatureFlags } from "@/features/featureFlags";
import type { FeatureKey } from "@/features/featureFlags";

interface HomeShortcut {
    to: string;
    title: string;
    description: string;
    icon: typeof BookOpen;
    badgeText: string;
    badgeVariant: "primary" | "secondary" | "neutral" | "accent";
    featureKey?: FeatureKey;
}

export function HomePage() {
    const { isFeatureEnabled } = useFeatureFlags();
    const prefetchRoute = usePublicRoutePrefetch();

    const studentShortcuts: HomeShortcut[] = [
        {
            to: "/student/materials",
            title: LABELS.materials,
            description: "ધોરણ ૧ થી ૮ માટે અભ્યાસ સામગ્રી",
            icon: BookOpen,
            badgeText: "અભ્યાસ",
            badgeVariant: "primary",
            featureKey: "MATERIALS",
        },
        {
            to: "/student/results",
            title: LABELS.results,
            description: "ત્રિમાસિક કસોટી અને પરીક્ષા પરિણામ અંગેની માહિતી",
            icon: GraduationCap,
            badgeText: "પરિણામ",
            badgeVariant: "secondary",
            featureKey: "EXAM_RESULTS",
        },
        {
            to: "/student/downloads",
            title: LABELS.downloads,
            description: "શાળાના ઉપયોગી ફોર્મ, પત્રકો અને અરજી નમૂના",
            icon: Download,
            badgeText: "ડાઉનલોડ",
            badgeVariant: "neutral",
            featureKey: "DOWNLOADS",
        },
        {
            to: "/notices",
            title: LABELS.notices,
            description: "શાળાની તાજી જાહેરાતો અને અગત્યની સૂચનાઓ",
            icon: Newspaper,
            badgeText: "સૂચના",
            badgeVariant: "accent",
            featureKey: "NOTICES",
        },
    ];

    const visibleShortcuts = studentShortcuts.filter(
        (sc) => !sc.featureKey || isFeatureEnabled(sc.featureKey),
    );

    return (
        <div className="space-y-8 sm:space-y-12">
            {/* Student Quick Access Section */}
            <section aria-labelledby="student-corner-heading">
                <div className="flex items-center justify-between gap-2 sm:gap-4 mb-4">
                    <div className="min-w-0 flex-1">
                        <h2
                            id="student-corner-heading"
                            className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 truncate"
                        >
                            {LABELS.studentCorner}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5 truncate">
                            વિદ્યાર્થીઓ અને વાલીઓ માટે જરૂરી વિભાગો
                        </p>
                    </div>
                    <Link
                        to="/student"
                        className="inline-flex shrink-0 items-center gap-1 text-xs sm:text-sm font-semibold text-brand-900 hover:text-brand-950"
                    >
                        <span>બધું જુઓ</span>
                        <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {visibleShortcuts.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.to}
                                to={item.to}
                                onFocus={() => prefetchRoute(item.to)}
                                onPointerEnter={(event) => {
                                    if (event.pointerType === "mouse") prefetchRoute(item.to);
                                }}
                                className="group flex w-full min-w-0 min-h-44 flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-brand-900/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-900 sm:p-5"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex size-11 items-center justify-center rounded-lg bg-blue-50 text-brand-900 group-hover:bg-brand-900 group-hover:text-white transition-colors">
                                            <Icon size={22} aria-hidden="true" />
                                        </div>
                                        <Badge variant={item.badgeVariant} size="sm">
                                            {item.badgeText}
                                        </Badge>
                                    </div>
                                    <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-900 transition-colors">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                                <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-brand-900">
                                    <span>પ્રવેશ કરો</span>
                                    <ArrowRight
                                        size={13}
                                        className="transition-transform group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* School Highlights & Contact Banner */}
            {/* <section
        aria-labelledby="contact-summary-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
      >
        <h2
          id="contact-summary-heading"
          className="text-lg sm:text-xl font-bold text-slate-900 mb-4"
        >
          શાળા સંપર્ક અને સ્થાન
        </h2>
        <div className="grid grid-cols-1 gap-6 text-sm md:grid-cols-2">
          <div className="flex items-start gap-3">
            <MapPin className="text-blue-900 shrink-0 mt-1" size={20} aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-800">સરનામું</p>
              <p className="text-slate-600 mt-0.5">{school.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="text-blue-900 shrink-0 mt-1" size={20} aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-800">ઈમેઈલ</p>
              <a
                href={`mailto:${school.email}`}
                className="text-blue-900 hover:underline mt-0.5 block break-all"
              >
                {school.email}
              </a>
            </div>
          </div>
        </div>
      </section> */}
        </div>
    );
}
