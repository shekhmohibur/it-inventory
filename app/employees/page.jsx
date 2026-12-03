import { UserPlus } from "lucide-react";

<form action={addEmployee} className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
  <input
    name="name"
    placeholder="Full Name"
    required
    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
  />
  <input
    name="email"
    type="email"
    placeholder="Email Address"
    required
    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
  />
  <input
    name="department"
    placeholder="Department (e.g., Engineering)"
    required
    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
  />
  <button
    type="submit"
    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3730AA] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#16115E]"
  >
    <UserPlus className="h-4 w-4" />
    Add Employee
  </button>
</form>