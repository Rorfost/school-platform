import { School } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useEffectiveSchoolInfo } from "@/features/school/useSchoolData";
import { toGujaratiNumber } from "@/utils/gujarati";

export function HomePage() {
    const school = useEffectiveSchoolInfo();
    const schoolName = school.name || "School Platform";

    return (
        <div className="flex min-h-[calc(100vh-15rem)] w-full items-stretch">
            <Card className="flex w-full items-center justify-center p-6 sm:p-12">
                <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
                    {school.logoUrl ? (
                        <img
                            src={school.logoUrl}
                            alt={schoolName}
                            className="size-24 sm:size-32 rounded-full object-contain border border-blue-100 bg-white shadow-sm p-1.5"
                        />
                    ) : (
                        <div className="flex size-24 sm:size-32 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-brand-900 shadow-sm">
                            <School size={44} aria-hidden="true" />
                        </div>
                    )}

                    <h1 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 break-words">
                        {schoolName}
                    </h1>

                    {school.motto && (
                        <p className="mt-2 text-sm sm:text-base font-semibold text-brand-900">
                            {school.motto}
                        </p>
                    )}

                    {/* {school.address && (
                        <p className="mt-2 text-sm text-slate-600">{school.address}</p>
                    )} */}

                    {school.about && (
                        <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
                            {school.about}
                        </p>
                    )}

                    {(school.establishedYear || school.medium || school.schoolType) && (
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-600">
                            {school.establishedYear && (
                                <span className="rounded-full bg-slate-100 px-3 py-1">
                                    સ્થાપના: {toGujaratiNumber(school.establishedYear)}
                                </span>
                            )}
                            {school.medium && (
                                <span className="rounded-full bg-slate-100 px-3 py-1">
                                    {school.medium}
                                </span>
                            )}
                            {school.schoolType && (
                                <span className="rounded-full bg-slate-100 px-3 py-1">
                                    {school.schoolType}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}
