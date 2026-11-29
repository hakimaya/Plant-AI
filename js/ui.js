import { validation,validationdata } from "./validation.js";
import { fetchtasks } from "./api.js";
import { saveproject,deleteproject } from "./storage.js";


const projectformulaire = document.querySelector("#project-form");
const generatebutton = document.getElementById("generate");
const generationp = document.getElementById("generation");

//getting data from formulaire 
export function getdata(){
    let projectform = {
    name : document.getElementById("name").value.trim(),
    description : document.getElementById("description").value.trim(),
    brief : document.getElementById("brief").value.trim(),
    duration : document.getElementById("duration").value.trim(),
    developers : document.getElementById("developers").value.trim(),
    technologies : document.getElementById("technologies").value.trim(),
    difficulty : document.getElementById("difficulty").value.trim(),
    }
    return projectform;
}


//disbale end enable button and submit 
export async function ui()
{
    if(projectformulaire)
    {
        projectformulaire.addEventListener("input", function(){
        let p = getdata();
        if(!validation(p)){generatebutton.disabled = true}
        if(validation(p)){generatebutton.disabled = false}
        })

        projectformulaire.addEventListener("submit",async function(event){
            event.preventDefault();
            let p = getdata();
            if(!validation(p)){return;}
            else{
                generationp.textContent = "Génération du plan en cours...";
                generatebutton.disabled = true;
                let tasks = await fetchtasks();
                if(validationdata(tasks,p.duration))
                {
                    const project = {
                        ...p,
                        id: crypto.randomUUID(),
                        tasks: tasks.tasks
                    };
                    saveproject(project);
                    window.location.href = `./project.html?id=${project.id}`;
                }
    
            }
        })
    }
}


//counter counting number of tasks 
const totaltask = document.getElementById("total-tasks");
const todocount = document.getElementById("todo-count");
const progresscount = document.getElementById("progress-count");
const donecount = document.getElementById("done-count");
export function affichercounter(tasks)
{
    if(totaltask)
    {
            let todo = 0;
        let done = 0;
        let progress = 0;
        for(let task of tasks.tasks)
        {
            if(task.status === "Done"){
                done ++;
            }
            else if(task.status === "To Do")
            {
                todo ++;
            }
            else if(task.status === "In Progress")
            {
                progress++;
            }
        }
        totaltask.textContent = done + todo + progress;
        todocount.textContent = todo;
        donecount.textContent = done;
        progresscount.textContent = progress;
    }
    
}


//affichage des tasks

export function affichertask(tasks)
{
    const todotask = document.getElementById("todo-tasks");
    const progresstask = document.getElementById("progress-tasks");
    const donetask = document.getElementById("done-tasks");

    if(!todotask || !progresstask || !donetask)
    {
        return;
    }

    // Project Overview
    let hours = 0;
    let done = 0;

    for(let task of tasks.tasks)
    {
        hours += task.estimatedTime;

        if(task.status === "Done")
        {
            done++;
        }
    }

    let capacity = tasks.duration * tasks.developers * 8;
    let percentage = 0;

    if(tasks.tasks.length > 0)
    {
        percentage = Math.round((done / tasks.tasks.length) * 100);
    }

    document.getElementById("project-title").textContent = tasks.name;

    document.getElementById("project-summary").textContent =
        `Duration: ${tasks.duration} days |
        Developers: ${tasks.developers} |
        Estimated: ${hours}h |
        Capacity: ${capacity}h |
        Progress: ${percentage}%`;


    // Kanban task cards
    let contenutodo = "";
    let contenuprogress = "";
    let contenudone = "";

    for(let task of tasks.tasks)
    {
        let dependencies = task.dependencies.join(", ");

        if(task.dependencies.length === 0)
        {
            dependencies = "None";
        }

        let content = `
            <article class="task-card border border-slate-300 rounded-lg bg-white p-4 mb-3"
                     data-id="${task.id}">

                <span class="task-id text-xs text-gray-500">
                    ${task.id}
                </span>

                <h3 class="task-title font-bold mt-2 mb-3">
                    ${task.title}
                </h3>

                <div class="flex gap-2 mb-3">

                    <span class="task-priority bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                        ${task.priority}
                    </span>

                    <span class="task-size bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs">
                        ${task.size}
                    </span>

                </div>

                <div class="task-info text-sm space-y-1">

                    <p>Estimated: ${task.estimatedTime}h</p>

                    <p>Deadline: ${task.deadline}</p>

                    <p>Dependencies: ${dependencies}</p>

                </div>

            </article>
        `;

        if(task.status === "Done")
        {
            contenudone += content;
        }
        else if(task.status === "To Do")
        {
            contenutodo += content;
        }
        else if(task.status === "In Progress")
        {
            contenuprogress += content;
        }
    }

    todotask.innerHTML = contenutodo;
    progresstask.innerHTML = contenuprogress;
    donetask.innerHTML = contenudone;
}


export function afficherprojects(projects)
{
    //Progress = (Number of completed tasks / Total number of tasks) * 100
    const cardcontainer = document.getElementById("projects-container");
    let content = "";
    let pourcentage = 0;
    for(let project of projects)
    {
        let counter = 0;
        for(let task of project.tasks)
        {
            if(task.status === "Done")
            {
                counter++;
            }
        }
        if(project.tasks.length === 0)
        {
            pourcentage = 0;
        }
        else{pourcentage = Math.round((counter / project.tasks.length) * 100);}
        content += `
    <article class="space-y-2 rounded border border-slate-300 bg-white p-4">

        <h2 class="text-lg font-bold">${project.name}</h2>

        <p class="description">${project.description}</p>

        <p class="text-sm">${project.technologies}</p>

        <p class="text-sm">Difficulty: ${project.difficulty}</p>

        <p class="text-sm">Total tasks: ${project.tasks.length}</p>

        <p class="text-sm">Completed tasks: ${counter}</p>

        <p class="text-sm">
            Remaining tasks: ${project.tasks.length - counter}
        </p>

        <p class="text-sm">Progress: ${pourcentage}%</p>

        <progress
            value="${pourcentage}"
            max="100"
            class="w-full accent-indigo-600">
        </progress>

        <a href="./project.html?id=${project.id}"
           class="text-indigo-600">
            Open Project
        </a>

        <button type="button"
                class="delete-project text-red-700"
                data-id="${project.id}">
            Supprimer
        </button>

    </article>
`;
    }
    cardcontainer.innerHTML = content;
    const deletebutton = document.querySelectorAll(".delete-project");
    deletebutton.forEach((button) => {
        button.addEventListener("click", function()
        {
            if(confirm("are you sure to delete this project?"))
            {
                deleteproject(button.dataset.id);
                window.location.reload();
            }
        });
    });
    
} 
export function checkprojects(projects)
{
    if(projects.length != 0)
    {
        return true;
    }
    else
    {
        return false;
    }
}