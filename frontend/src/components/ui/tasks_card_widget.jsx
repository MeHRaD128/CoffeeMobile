import React from "react";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  FaPlus,
  FaCheckCircle,
  FaPlusCircle,
  FaArrowCircleUp,
} from "react-icons/fa";
import { FaNetworkWired } from "react-icons/fa";
import { IoIosWifi } from "react-icons/io";
import { AiOutlineGlobal } from "react-icons/ai";
import { BsWifi, BsGlobe, BsPlug, BsXOctagon } from "react-icons/bs";
import { FaArrowUp, FaArrowDown, FaSignal } from "react-icons/fa";
import BaseCardWidget from "@/shared/ui/card/base_card_widget";
import MaintenanceBanner from "@/shared/ui/common/maintenance_banner";
import PersianRibbon from "@/shared/ui/common/persian_ribbon";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { FaFlag, FaListCheck, FaPen, FaXmark } from "react-icons/fa6";
import { FaEdit, FaCircle } from "react-icons/fa";

export default function TasksCardWidget() {
  const [isFocused, setIsFocused] = useState(false);
  const [taskText, setTaskText] = useState("");
  const [descriptionText, setDescriptionText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [editingIndex, setEditingIndex] = useState(null);
  const textareaRef = useRef(null);
  const containerRef = useRef(null);

  // localStorage
  const TASKS_KEY = "user_tasks";

  const getTasks = () => {
    try {
      const saved = localStorage.getItem(TASKS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const saveTasks = (tasks) => {
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks:", e);
    }
  };

  const [tasks, setTasks] = useState(getTasks());

  const handleInputFocus = () => setIsFocused(true);
  const handleInputBlur = () => {
    if (!taskText.trim() && !descriptionText.trim()) {
      setIsFocused(false);
      return;
    }
    addOrUpdateTask();
  };

  const addOrUpdateTask = () => {
    const newTask = {
      id: Date.now(),
      title: taskText.trim(),
      description: descriptionText.trim(),
      priority,
      isCompleted: false, // اضافه شد
      createdAt: new Date().toISOString(),
    };

    let updatedTasks;
    if (editingIndex !== null) {
      updatedTasks = tasks.map((task, index) =>
        index === editingIndex ? newTask : task
      );
      setEditingIndex(null);
    } else {
      updatedTasks = [...tasks, newTask];
    }

    setTasks(updatedTasks);
    saveTasks(updatedTasks);
    setTaskText("");
    setDescriptionText("");
    setPriority("medium");
    setIsFocused(false);
  };

  const toggleComplete = (id) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
    );
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  const deleteTask = (id) => {
    const updatedTasks = tasks.filter((task) => task.id !== id);
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  const editTask = (task, index) => {
    setTaskText(task.title);
    setDescriptionText(task.description);
    setPriority(task.priority);
    setEditingIndex(index);
    setIsFocused(true);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "15px";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        80
      )}px`;
    }
  }, [descriptionText]);

  useEffect(() => {
    const savedTasks = getTasks();
    setTasks(savedTasks);
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg--500/20 border-red-500/40 text-red-300";
      case "medium":
        return "bg--500/20 border-yellow-500/40 text-yellow-300";
      case "low":
        return "bg--500/20 border-green-500/40 text-green-300";
      default:
        return "bg-gray-500/20 border-gray-500/40 text-gray-300";
    }
  };

  // Click outside handler
  const handleClickOutside = useCallback(
    (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        // اگه خالیه یا edit mode نیست، ببند
        if (
          !taskText.trim() &&
          !descriptionText.trim() &&
          editingIndex === null
        ) {
          setIsFocused(false);
          setEditingIndex(null);
          setTaskText("");
          setDescriptionText("");
          setPriority("medium");
        }
      }
    },
    [taskText, descriptionText, editingIndex]
  );

  // Add event listener
  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  // Prevent blur when clicking inside input/textarea
  const handleFocus = () => {
    setIsFocused(true);
  };

  return (
    <div className="tasks-card-widget">
      <div className="relative flex flex-col items-center justify-center gap-0.5 p-0 overflow-hidden text-center transition-all duration-500 rounded-xl group">
        <BaseCardWidget size="baseComp">
          <PersianRibbon />

          <div className="flex flex-col h-full w-full">
            {/* ========================== Title Box ========================== */}
            <div className="relative select-none z-20 pb-2 flex items-center justify-between w-full">
              <div className="flex items-center gap-x-0.5">
                <button
                  type="button"
                  className="btn cursor-pointer  h-6 w-6 p-0 flex items-center justify-center rounded-full border-none! shadow-none!   btn-xs active:translate-y-0!"
                >
                  <FaFlag
                    size={"12px"}
                    className="text-content opacity-70 hover:opacity-100"
                  />
                </button>
              </div>
              <div className="flex items-center gap-1">
                <div className="relative tracking-tight">
                  <h3>ثبت وظایف</h3>
                </div>
                <div className="relative opacity-70">
                  <FaListCheck />
                </div>
              </div>
            </div>

            <div dir="rtl" className="flex flex-col w-full h-full gap-2 py-1">
              {/* ========================== Bottom items ========================== */}
              {/* <div className="p-2 border rounded-2xl bg-base-200/40 border-white/5 bg-gray-500/5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div
                    className="inline-block"
                    data-tooltip-id="internet-ping"
                    data-tooltip-content="زمان پاسخ"
                    data-tooltip-place="top"
                  >
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5 bg-gray-500/5">
                      <FaSignal />
                      <span className="text-xs font-medium text-muted">
                        0 m/s
                      </span>
                    </div>
                  </div>
                  <div
                    className="inline-block"
                    data-tooltip-id="internet-upload"
                    data-tooltip-content="سرعت آپلود"
                    data-tooltip-place="top"
                  >
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5 bg-gray-500/5">
                      <FaArrowUp size={"15px"} />
                      <span className="text-xs font-medium text-muted">
                        0.0 kB
                      </span>
                    </div>
                  </div>
                  <div
                    className="inline-block"
                    data-tooltip-id="internet-download"
                    data-tooltip-content="سرعت دانلود"
                    data-tooltip-place="top"
                  >
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5 bg-gray-500/5">
                      <FaArrowDown />
                      <span className="text-xs font-medium text-muted">
                        0.0 kB
                      </span>
                    </div>
                  </div>
                </div>
              </div> */}

              {/* ========================== Tasks List ========================== */}
              <div className="absolute inset-0 bg-linear-to-br from-base-200/80 to-base-200/60" />

              <div
                ref={containerRef}
                className="relative z-10 flex flex-col h-86"
              >
                {/* لیست تسک‌ها */}
                <div className="flex-1 flex flex-col overflow-y-auto gap-1.75 pt-0 pb-2 px-0">
                  {tasks.map((task, index) => (
                    <div
                      key={task.id}
                      className={`p-2 border rounded-2xl bg-base-200/40 border-white/5 bg-gray-500/5 transition-all ${
                        task.isCompleted
                          ? "opacity-60 bg-green-500/10 border-green-500/30"
                          : ""
                      }`}
                    >
                      <div className="flex justify-between gap-3 mb-2">
                        {/* Complete Checkbox */}
                        <button
                          onClick={() => toggleComplete(task.id)}
                          className={`p-2 flex items-center justify-center hover:scale-105 transition-all ${
                            task.isCompleted
                              ? "bg--500/30 border--500/50 shadow--500/25"
                              : "bg-/10 border-/20 hover:bg-/20"
                          }`}
                          title={
                            task.isCompleted ? "تسک کامل نشده" : "تسک کامل شد"
                          }
                        >
                          {task.isCompleted ? (
                            <FaCheckCircle className="size-4 text-green-400" />
                          ) : (
                            <FaCircle className="size-4 text-gray-400" />
                          )}
                        </button>

                        {/* Priority Indicator */}
                        <div
                          className={`p-2 rounded-xl flex items-center justify-center ${getPriorityColor(
                            task.priority
                          )} `}
                        >
                          <span className="text-xs font-medium">
                            {task.priority === "high"
                              ? "🔴"
                              : task.priority === "medium"
                              ? "🟡"
                              : "🟢"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div
                            className={`font-bold text-xl mb-1 line-clamp-2 ${
                              task.isCompleted
                                ? "line-through decoration-2 decoration-green-400"
                                : ""
                            }`}
                          >
                            {task.title}
                          </div>
                          {task.description && (
                            <div
                              className={`text-xs line-clamp-6 ${
                                task.isCompleted
                                  ? "line-through decoration-2 decoration-green-400"
                                  : ""
                              }`}
                            >
                              {task.description}
                            </div>
                          )}
                        </div>

                        <div className="relative flex items-center gap-1">
                          {/* Edit Button */}
                          <button
                            onClick={() => editTask(task, index)}
                            className="size-4 flex items-center justify-center rounded-xl text-gray-400 hover:text-blue-500 hover:bg-blue-500/20 transition-all"
                            title="ویرایش"
                          >
                            <FaPen className="size-3" />
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="size-4 flex items-center justify-center rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-500/20 transition-all ml-1"
                            title="حذف"
                          >
                            <FaXmark className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ========================== Tasks Input ========================== */}
                {/* Input جدید */}
                <div
                  className={`px-2 pb-0 transition-all duration-300 ease-out rounded-2xl border border-white/10 overflow-hidden ${
                    isFocused
                      ? "pt-0 shadow-2xl shadow-blue-500/20 bg-white/10 backdrop-blur-xl border-white/20"
                      : "pt-1.5 bg-white/5"
                  }`}
                >
                  <div className="flex flex-col gap-y-2 px-3 py-3">
                    <div className="flex">
                      <input
                        value={taskText}
                        onChange={(e) => setTaskText(e.target.value)}
                        onFocus={handleFocus}
                        placeholder={
                          editingIndex !== null
                            ? "ویرایش تسک..."
                            : "نوشتن تسک جدید"
                        }
                        className="w-full font-bold text-sm text-white bg-transparent outline-none placeholder:text-gray-300"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            addOrUpdateTask();
                          }
                        }}
                      />
                      {/* <button className="relative">
                        <FaPlus size={"22px"} className="" />
                      </button> */}
                      <button
                        type="button"
                        onClick={addOrUpdateTask}
                        className="btn flex items-center cursor-pointer rounded-full px-0! w-7 h-6 btn-primary text-white bg-blue-700 btn-sm active:translate-y-0!"
                      >
                        <svg
                          stroke="currentColor"
                          fill="none"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          height="24"
                          width="24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                      </button>
                    </div>

                    {isFocused && (
                      <>
                        <textarea
                          ref={textareaRef}
                          value={descriptionText}
                          onChange={(e) => setDescriptionText(e.target.value)}
                          placeholder="توضیحات..."
                          className="w-full font-medium text-xs resize-none max-h-20 bg-transparent text-white outline-none placeholder:text-gray-300"
                          rows={1}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              addOrUpdateTask();
                            }
                          }}
                        />

                        {/* Priority Selector */}
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-xs text-gray-400">اولویت:</span>
                          <div className="flex gap-1">
                            {["low", "medium", "high"].map((p) => (
                              <button
                                key={p}
                                className={`p-1.5 rounded-lg text-xs font-medium transition-all shadow- ${
                                  priority === p
                                    ? getPriorityColor(p)
                                        .replace("20", "40")
                                        .replace("40", "60")
                                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                                }`}
                                onClick={() => setPriority(p)}
                              >
                                {p === "high"
                                  ? "🔴"
                                  : p === "medium"
                                  ? "🟡"
                                  : "🟢"}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {/* ========================== Bottom space ========================== */}
              <div className="flex justify-between gap-0.5 px-1  rounded-2xl bg-base-200/40"></div>
            </div>
            <MaintenanceBanner />
          </div>
          <Tooltip id="internet-ping" className="tooltip fixed" />
          <Tooltip id="internet-upload" className="tooltip fixed" />
          <Tooltip id="internet-download" className="tooltip fixed" />
        </BaseCardWidget>
      </div>
    </div>
  );
}
