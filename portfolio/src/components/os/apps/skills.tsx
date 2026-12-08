import { skills } from "@/constants"

const GROUPS: { name: string; members: string[] }[] = [
  { name: "Frontend", members: ["React.js", "Next.js", "JavaScript", "Typescript", "Tailwind", "ShadCN", "Zustand", "Jotai", "React Native", "Expo"] },
  { name: "Backend", members: ["Node.js", "Express.js", "Python", "Golang", "FastAPI", "Websockets", "Postgres", "MongoDB", "Firebase"] },
  { name: "Cloud & DevOps", members: ["GCP", "Serverless Architecture", "AWS", "Docker", "Vercel", "Netlify"] },
  { name: "AI", members: ["Langchain", "Langgraph", "Cursor", "OpenCode", "Codex"] },
  { name: "Tools", members: ["Git", "Github", "Postman", "Bruno"] },
]

/** Groups the flat skills list; anything not mapped above lands in "Other" so new skills still show. */
function groupSkills() {
  const placed = new Set<string>()
  const groups = GROUPS.map((g) => {
    const members = g.members.filter((m) => skills.includes(m))
    members.forEach((m) => placed.add(m))
    return { name: g.name, members }
  })
  const other = skills.filter((s) => !placed.has(s))
  if (other.length) groups.push({ name: "Other", members: other })
  return groups.filter((g) => g.members.length)
}

export default function Skills() {
  const groups = groupSkills()
  return (
    <>
      <div className="os-scroll flex-1 min-h-0 flex flex-col gap-4 p-4">
        {groups.map((group) => (
          <section key={group.name}>
            <h3 className="os-group-label">{group.name}</h3>
            <div className="os-group flex flex-wrap gap-1.5">
              {group.members.map((skill) => (
                <span key={skill} className="os-chip">{skill}</span>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="os-statusbar">
        <span>{skills.length} skills in {groups.length} groups</span>
      </div>
    </>
  )
}
