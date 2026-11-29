"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  ArrayOfObjectsInputProps,
  set,
  useClient,
  useFormValue,
} from "sanity";
import { apiVersion } from "../env";

interface CourseRefValue {
  _ref?: string;
}

interface SessionItemValue {
  _key: string;
  _type: "sessionItem";
  week?: number;
  day?: number;
  sessionTitle?: string;
  sessionDesc?: string;
  subContent?: string[];
}

interface CourseMeta {
  title?: string;
  total_sessions?: number;
  sessions_per_week?: number;
}

function generateKey(index: number): string {
  return `session-${index + 1}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CurriculumSessionsInput(props: ArrayOfObjectsInputProps) {
  const { value, onChange, renderDefault } = props;
  const client = useClient({ apiVersion });
  const courseRef = useFormValue(["course"]) as CourseRefValue | undefined;

  const [fetchedCourse, setFetchedCourse] = useState<{
    id: string;
    meta: CourseMeta | null;
  } | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const courseId = courseRef?._ref;

  useEffect(() => {
    if (!courseId) return;

    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (!cancelled) setLoadingId(courseId);
        return client.fetch<CourseMeta | null>(
          `*[_id == $id][0]{ title, total_sessions, sessions_per_week }`,
          { id: courseId }
        );
      })
      .then((res) => {
        if (!cancelled) {
          setFetchedCourse({ id: courseId, meta: res });
          setLoadingId(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadingId(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [client, courseId]);

  const courseMeta = courseId && fetchedCourse?.id === courseId ? fetchedCourse.meta : null;
  const loadingCourse = Boolean(courseId && loadingId === courseId && fetchedCourse?.id !== courseId);

  const currentItems = useMemo(
    () => (Array.isArray(value) ? value : []) as SessionItemValue[],
    [value]
  );
  const totalSessions = courseMeta?.total_sessions || 0;
  const sessionsPerWeek = Math.max(1, courseMeta?.sessions_per_week || 2);
  const totalWeeks = totalSessions > 0 ? Math.ceil(totalSessions / sessionsPerWeek) : 0;

  const handleSyncSessions = useCallback(() => {
    if (!totalSessions || totalSessions <= 0) return;

    const nextItems: SessionItemValue[] = [];
    for (let i = 0; i < totalSessions; i++) {
      const existing = currentItems[i];
      const computedWeek = Math.floor(i / sessionsPerWeek) + 1;
      const computedDay = i + 1;

      nextItems.push({
        _key: existing?._key || generateKey(i),
        _type: "sessionItem",
        week: computedWeek,
        day: computedDay,
        sessionTitle: existing?.sessionTitle || `Buổi ${computedDay}: `,
        sessionDesc: existing?.sessionDesc || "",
        subContent: existing?.subContent || [],
      });
    }

    onChange(set(nextItems));
  }, [currentItems, onChange, sessionsPerWeek, totalSessions]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div
        style={{
          padding: "14px 16px",
          borderRadius: "8px",
          border: "1px solid rgba(175, 68, 90, 0.25)",
          backgroundColor: "rgba(175, 68, 90, 0.05)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div style={{ fontSize: "13px", lineHeight: "1.5" }}>
          {!courseId ? (
            <span>
              👆 Hãy chọn <strong>Khóa học</strong> ở trên để tự động lấy số buổi và chia tuần.
            </span>
          ) : loadingCourse ? (
            <span>⏳ Đang đọc thông tin số buổi từ Khóa học...</span>
          ) : totalSessions > 0 ? (
            <span>
              📚 Khóa <strong>{courseMeta?.title || "đã chọn"}</strong>:{" "}
              <strong>{totalSessions} buổi</strong> ({sessionsPerWeek} buổi/tuần →{" "}
              <strong>{totalWeeks} tuần</strong>). Hiện có{" "}
              <strong>{currentItems.length}</strong> buổi trong lộ trình.
            </span>
          ) : (
            <span>
              ⚠️ Khóa học này chưa nhập <strong>Tổng số buổi học (total_sessions)</strong>. Hãy cập nhật ở mục Courses trước.
            </span>
          )}
        </div>

        {courseId && totalSessions > 0 && (
          <button
            type="button"
            onClick={handleSyncSessions}
            style={{
              padding: "8px 14px",
              borderRadius: "6px",
              border: "none",
              background: "linear-gradient(90deg, #784080, #AF445A)",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            {currentItems.length === 0
              ? `⚡ Tự động tạo ${totalSessions} buổi (${totalWeeks} tuần)`
              : `🔄 Đồng bộ đúng ${totalSessions} buổi (${totalWeeks} tuần)`}
          </button>
        )}
      </div>

      {renderDefault(props)}
    </div>
  );
}
