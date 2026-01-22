const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {
  const { Tasklists } = this.entities;


    this.before('CREATE', Tasklists, async (req) => {
    const { maxId } = await SELECT.one`max(TaskID) as maxId`.from(Tasklists);
    req.data.TaskID = (maxId || 0) + 1;
  });

  this.after('READ', 'Tasklists', each => {
    if (each.ParentID == null) {
      each.HierarchyLevel = 0;
      each.DrillState = "expanded";
    } else {
      // just set level = 1 for now, could be recursive
      each.HierarchyLevel = 1;
      each.DrillState = "leaf";
    }
  });


   this.before('DELETE', Tasklists, async (req) => {
    const { TaskID } = req.data;

    // Check if children exist
    const children = await SELECT.from(Tasklists).where({ ParentID: TaskID });

    if (children.length > 0) {
      req.reject(400, `Cannot delete Task ${TaskID} because it has ${children.length} sub-task(s). Please delete them first.`);
    }
  });
  this.on("CreateTasklists", async (req) => {
    const { tasks } = req.data;

    // Keep your early return
    if (!tasks || tasks.length === 0) {
        return { 
            count: 0, 
            inserted: 0, 
            updated: 0,
            tasks: []
        };
    }

    let insertCount = 0;
    let updateCount = 0;
    const processedTaskIDs = [];

    // Map to track temporary negative IDs -> real generated IDs
    const idMap = new Map();

    // Sort tasks: process parents before children
    const sortedTasks = this._sortTasksByHierarchy(tasks);

    for (const task of sortedTasks) {
        // Update ParentID if it was a temporary negative ID
        if (task.ParentID && task.ParentID < 0 && idMap.has(task.ParentID)) {
            task.ParentID = idMap.get(task.ParentID);
        }

        if (task.TaskID && task.TaskID > 0) {
            // Existing task -> Update
            const { TaskID, ...updateData } = task;
            const existingTask = await SELECT.one.from(Tasklists).where({ TaskID });

            if (existingTask) {
                await UPDATE(Tasklists).set(updateData).where({ TaskID });
                updateCount++;
                processedTaskIDs.push(TaskID);
            } else {
                // Insert with given TaskID (rare case)
                await INSERT.into(Tasklists).entries(task);
                insertCount++;
                processedTaskIDs.push(TaskID);
            }
        } else {
            // New task -> Insert
            const existingTask = await SELECT.one.from(Tasklists).where({
                Description: task.Description,
                usecase_ID: task.usecase_ID,
                ParentID: task.ParentID
            });

            if (existingTask) {
                // Similar task exists -> Update it
                const { TaskID, ...updateData } = task;
                await UPDATE(Tasklists).set(updateData).where({ TaskID: existingTask.TaskID });
                updateCount++;
                processedTaskIDs.push(existingTask.TaskID);

                // Map old negative ID to existing ID
                if (task.TaskID && task.TaskID < 0) {
                    idMap.set(task.TaskID, existingTask.TaskID);
                }
            } else {
                // Insert new task with auto-generated TaskID
                const { maxId } = await SELECT.one`max(TaskID) as maxId`.from(Tasklists);
                const newTaskID = (maxId || 0) + 1;

                const { TaskID: oldTempID, ...taskData } = task;

                await INSERT.into(Tasklists).entries({
                    ...taskData,
                    TaskID: newTaskID
                });

                insertCount++;
                processedTaskIDs.push(newTaskID);

                // Map temporary negative ID to real generated ID
                if (oldTempID && oldTempID < 0) {
                    idMap.set(oldTempID, newTaskID);
                }
            }
        }
    }

    // Fetch all processed tasks to return
    const savedTasks = await SELECT.from(Tasklists).where({
        TaskID: { in: processedTaskIDs }
    });

    return { 
        count: insertCount + updateCount,
        inserted: insertCount,
        updated: updateCount,
        tasks: savedTasks
    };
});

// Helper function to sort tasks by hierarchy (parents first)
this._sortTasksByHierarchy = function(tasks) {
    const sorted = [];
    const taskMap = new Map();

    // Map all tasks (use TaskID or temp key)
    tasks.forEach(task => {
        const key = task.TaskID || `temp_${task.Description}_${Math.random()}`;
        taskMap.set(key, task);
    });

    const addTask = (task, visited = new Set()) => {
        const key = task.TaskID || `temp_${task.Description}`;

        if (visited.has(key)) return;
        visited.add(key);

        // Add parent first if negative ID
        if (task.ParentID && task.ParentID < 0) {
            const parent = Array.from(taskMap.values()).find(t => t.TaskID === task.ParentID);
            if (parent) {
                addTask(parent, visited);
            }
        }

        sorted.push(task);
    };

    tasks.forEach(task => addTask(task));

    return sorted;
};
});