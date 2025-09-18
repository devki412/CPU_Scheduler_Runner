// server.js (Node.js + Express)
import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

const JUDGE0_URL =
  "https://judge0-ce.p.rapidapi.com/submissions"; // RapidAPI endpoint
const RAPIDAPI_KEY = "c0498a83b2mshf068099775c4403p15eb56jsn42b3d5aa6b2a";


// ✅ Your complete C++ code
const code = `#include <iostream>
#include <vector>
#include <algorithm>
#include <iomanip>
using namespace std;

struct Process {
    int pid;
    int arrival_time;
    int burst_time;
    int priority;
    int waiting_time;
    int turnaround_time;
};

void displayProcesses(vector<Process> &proc) {
    cout << "PID\\tAT\\tBT\\tPR\\tWT\\tTAT\\n";
    for (auto p : proc) {
        cout << p.pid << "\\t" << p.arrival_time << "\\t" << p.burst_time << "\\t"
             << p.priority << "\\t" << p.waiting_time << "\\t" << p.turnaround_time << "\\n";
    }
}

void displayGanttChart(vector<pair<int, int>> &timeline) {
    cout << "\\nGantt Chart:\\n";
    for (auto t : timeline)
        cout << "| P" << t.first << " ";
    cout << "|\\n";

    int time = 0;
    cout << "0";
    for (auto t : timeline) {
        time += t.second;
        cout << setw(5) << time;
    }
    cout << "\\n";
}

void FCFS(vector<Process> proc) {
    sort(proc.begin(), proc.end(), [](Process a, Process b) {
        return a.arrival_time < b.arrival_time;
    });
    int time = 0;
    vector<pair<int, int>> timeline;
    for (auto &p : proc) {
        if (time < p.arrival_time)
            time = p.arrival_time;
        p.waiting_time = time - p.arrival_time;
        p.turnaround_time = p.waiting_time + p.burst_time;
        time += p.burst_time;
        timeline.push_back({p.pid, p.burst_time});
    }
    cout << "\\n---FCFS Scheduling---\\n";
    displayProcesses(proc);
    displayGanttChart(timeline);
}

void SJF(vector<Process> proc) {
    int n = proc.size();
    vector<bool> completed(n, false);
    int completed_count = 0, time = 0;
    vector<pair<int, int>> timeline;

    while (completed_count < n) {
        int idx = -1, min_bt = 1e9;
        for (int i = 0; i < n; i++) {
            if (!completed[i] && proc[i].arrival_time <= time && proc[i].burst_time < min_bt) {
                min_bt = proc[i].burst_time;
                idx = i;
            }
        }
        if (idx == -1) {
            time++;
            continue;
        }
        proc[idx].waiting_time = time - proc[idx].arrival_time;
        proc[idx].turnaround_time = proc[idx].waiting_time + proc[idx].burst_time;
        time += proc[idx].burst_time;
        completed[idx] = true;
        completed_count++;
        timeline.push_back({proc[idx].pid, proc[idx].burst_time});
    }
    cout << "\\n---SJF Scheduling---\\n";
    displayProcesses(proc);
    displayGanttChart(timeline);
}

void PriorityScheduling(vector<Process> proc) {
    int n = proc.size();
    vector<bool> completed(n, false);
    int completed_count = 0, time = 0;
    vector<pair<int, int>> timeline;

    while (completed_count < n) {
        int idx = -1, highest_pr = 1e9;
        for (int i = 0; i < n; i++) {
            if (!completed[i] && proc[i].arrival_time <= time && proc[i].priority < highest_pr) {
                highest_pr = proc[i].priority;
                idx = i;
            }
        }
        if (idx == -1) {
            time++;
            continue;
        }
        proc[idx].waiting_time = time - proc[idx].arrival_time;
        proc[idx].turnaround_time = proc[idx].waiting_time + proc[idx].burst_time;
        time += proc[idx].burst_time;
        completed[idx] = true;
        completed_count++;
        timeline.push_back({proc[idx].pid, proc[idx].burst_time});
    }
    cout << "\\n---Priority Scheduling---\\n";
    displayProcesses(proc);
    displayGanttChart(timeline);
}

void RoundRobin(vector<Process> proc, int quantum) {
    int n = proc.size();
    vector<int> remaining_bt(n);
    for (int i = 0; i < n; i++)
        remaining_bt[i] = proc[i].burst_time;

    int time = 0;
    vector<pair<int, int>> timeline;
    bool done;
    do {
        done = true;
        for (int i = 0; i < n; i++) {
            if (remaining_bt[i] > 0 && proc[i].arrival_time <= time) {
                done = false;
                int t = min(quantum, remaining_bt[i]);
                remaining_bt[i] -= t;
                time += t;
                timeline.push_back({proc[i].pid, t});
                if (remaining_bt[i] == 0) {
                    proc[i].turnaround_time = time - proc[i].arrival_time;
                    proc[i].waiting_time = proc[i].turnaround_time - proc[i].burst_time;
                }
            }
        }
    } while (!done);

    cout << "\\n---Round Robin Scheduling (Quantum = " << quantum << ") ---\\n";
    displayProcesses(proc);
    displayGanttChart(timeline);
}

int main() {
    int n;
    cin >> n;

    vector<Process> proc(n);
    for (int i = 0; i < n; i++) {
        proc[i].pid = i + 1;
        cin >> proc[i].arrival_time >> proc[i].burst_time >> proc[i].priority;
        proc[i].waiting_time = proc[i].turnaround_time = 0;
    }

    int choice;
    cin >> choice;

    if (choice == 1)
        FCFS(proc);
    else if (choice == 2)
        SJF(proc);
    else if (choice == 3)
        PriorityScheduling(proc);
    else if (choice == 4) {
        int quantum;
        cin >> quantum;
        RoundRobin(proc, quantum);
    } else
        cout << "Invalid choice!\\n";

    return 0;
}
`;

app.post("/run", async (req, res) => {
  const { stdin } = req.body;

  try {
    const payload = {
      source_code: code,
      language_id: 52, // C++ (GCC 9.2.0)
      stdin: String(stdin || ""), // ✅ ensure it's always a string
    };

    // console.log("Payload to Judge0:", payload);

    const response = await axios.post(
      `${JUDGE0_URL}?base64_encoded=false&wait=true`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": RAPIDAPI_KEY,
          "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("Judge0 Error:", error.response?.data || error.message);
    res
      .status(500)
      .json({ error: error.response?.data || error.message });
  }
});

app.listen(5000, () => console.log("✅ Server running on port 5000"));
