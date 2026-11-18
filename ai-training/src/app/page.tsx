import { Suspense } from "react";
import { io } from "next/cache";
import { ApplyForm } from "./apply-form";
import { cancel } from "./actions";
import { CategoryBadge } from "./category-badge";
import { UserMenu } from "./user-menu";
import { loadParticipantView, type ParticipantStatus } from "@/lib/participant";
import { currentYear, dateParts, formatDate, formatMonth, type Round } from "@/lib/schedule";
import { categories, departments, type Entry } from "@/lib/store";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-5 sm:gap-8 sm:px-6 sm:py-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-sm font-bold tracking-[0.3em] text-accent-ink">SHUFFLE LUNCH</p>
          <Suspense fallback={<div className="h-10 w-36" aria-busy="true" />}>
            <UserMenu />
          </Suspense>
        </div>
        <h1 className="font-display text-[2.6rem] font-black leading-[1.15] tracking-tight text-primary-ink sm:text-6xl">
          ランチで、
          <br className="sm:hidden" />
          はじめまして。
        </h1>
      </header>

      <Suspense fallback={<div className="h-96 rounded-3xl bg-surface" aria-busy="true" />}>
        <Ticket />
      </Suspense>
    </main>
  );
}

/** 今月の回を1枚のチケットとして表示する。右（スマホでは上）が日付の半券 */
async function Ticket() {
  await io();
  const { round, applicantCount, me, status } = await loadParticipantView();

  return (
    <section
      aria-labelledby="this-month"
      className="flex flex-col overflow-hidden rounded-3xl bg-surface sm:flex-row"
    >
      <Stub round={round} applicantCount={applicantCount} />

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="this-month" className="font-display text-2xl font-bold">
            {formatMonth(round.key)}のシャッフルランチ
          </h2>
          <span
            className={`rounded-full px-3 py-0.5 text-sm font-bold ${
              round.isOpen ? "bg-accent/15 text-accent-ink" : "bg-line text-muted"
            }`}
          >
            {round.isOpen ? "募集中" : "締め切りました"}
          </span>
        </div>
        <Status round={round} status={status} myId={me?.id} />
      </div>
    </section>
  );
}

function Stub({ round, applicantCount }: { round: Round; applicantCount: number }) {
  const event = dateParts(round.eventDate);
  const deadline = dateParts(round.deadline);

  return (
    <dl className="ticket-tear grid grid-cols-[1fr_1fr_auto] gap-x-4 gap-y-4 border-b-2 border-dashed border-line bg-primary/10 px-5 py-4 sm:order-last sm:w-56 sm:grid-cols-1 sm:content-start sm:border-b-0 sm:border-l-2 sm:px-6 sm:py-8">
      <div>
        <dt className="text-xs text-muted sm:text-sm">開催日</dt>
        <dd className="font-display text-base font-black text-primary-ink sm:text-[1.75rem] sm:leading-snug">
          {event.day}
          <span className="text-xs font-bold sm:text-sm">（{event.weekday}）</span>
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted sm:text-sm">締め切り</dt>
        <dd className="font-display text-base font-bold sm:text-xl">
          {deadline.day}
          <span className="text-xs sm:text-sm">（{deadline.weekday}）</span>
        </dd>
        <dd className="hidden text-xs text-muted sm:block">23:59まで</dd>
      </div>
      <div>
        <dt className="text-xs text-muted sm:text-sm">申込者</dt>
        <dd className="font-display text-base font-bold sm:text-xl">
          {applicantCount}
          <span className="text-sm">人</span>
        </dd>
      </div>
    </dl>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl bg-background px-4 py-10 text-center font-display text-xl font-bold">
      {children}
    </p>
  );
}

function Status({
  round,
  status,
  myId,
}: {
  round: Round;
  status: ParticipantStatus;
  myId: string | undefined;
}) {
  switch (status.kind) {
    case "closed":
      return <Message>今月の受付は終了しました</Message>;
    case "apply":
      return <ApplyForm departments={departments} categories={categories} thisYear={currentYear()} />;
    case "applied":
      return (
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <div
            aria-hidden="true"
            className="stamp grid size-28 place-content-center rounded-full border-4 border-double border-primary font-display leading-tight text-primary-ink"
          >
            <span className="text-xs font-bold">{formatMonth(round.key)}</span>
            <span className="text-2xl font-black">受付済</span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold">申し込みました！</p>
          <p className="text-sm text-muted">締め切り後にグループが決まったら、この画面でお知らせします。</p>
          <form action={cancel}>
            <button className="mt-1 min-h-11 rounded-xl border border-line bg-surface px-5 text-sm text-muted hover:border-primary hover:text-primary-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              申し込みを取り消す
            </button>
          </form>
        </div>
      );
    case "tooFew":
      return <Message>申込者が3人未満のため、今月は開催を見送ります</Message>;
    case "waiting":
      return <Message>グループ分けの結果をお待ちください</Message>;
    case "group":
      return (
        <MyGroup
          round={round}
          groupNumber={status.groupNumber}
          members={status.members}
          myId={myId}
        />
      );
  }
}

function MyGroup({
  round,
  groupNumber,
  members,
  myId,
}: {
  round: Round;
  groupNumber: number;
  members: Entry[];
  myId: string | undefined;
}) {
  return (
    <section
      aria-labelledby="my-group"
      className="flex flex-col gap-3 rounded-2xl border-2 border-primary px-4 py-4 sm:px-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="my-group" className="font-display text-xl font-bold text-primary-ink">
          あなたのグループ
        </h3>
        <p className="font-display text-primary-ink">
          グループ <span className="text-3xl font-black">{groupNumber}</span>
        </p>
      </div>
      <ul className="flex flex-col">
        {members.map((m) => {
          const isMe = m.id === myId;
          return (
            <li
              key={m.id}
              className={`flex flex-wrap items-center justify-between gap-2 border-t border-line px-2 py-2.5 ${
                isMe ? "rounded-lg border-transparent bg-accent/10" : ""
              }`}
            >
              <div className="flex flex-col">
                <span className="font-bold">
                  {m.name}
                  {isMe && <span className="ml-2 text-sm text-accent-ink">（あなた）</span>}
                </span>
                <span className="text-sm text-muted">
                  {m.department}・{m.joinYear}年入社
                </span>
              </div>
              <CategoryBadge category={m.category} />
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">
        {formatDate(round.eventDate)}のお昼に、集合場所やお店をメンバーで相談して決めてください。
      </p>
    </section>
  );
}
