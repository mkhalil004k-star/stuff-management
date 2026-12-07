import AttendanceRequests from "../component/AttendanceRequests";

export default function Attendance() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
                    Attendance
                </h1>
                <p className="mt-1 text-sm text-stone-500">
                    Send an attendance request and the admin will accept or reject it
                </p>
            </div>

            <AttendanceRequests />
        </div>
    );
}