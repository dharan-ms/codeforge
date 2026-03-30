"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LANGUAGE_SEED_DATA = void 0;
/** Shared with `prisma/seed.ts` — single source for default languages */
exports.LANGUAGE_SEED_DATA = [
    {
        name: 'Python 3', key: 'python', fileName: 'main.py',
        compileCommand: null, runCommand: 'python3 main.py',
        dockerImage: 'codeforge-python:latest', version: 'Python 3.11', sortOrder: 1,
        template: `# Python 3\ndef main():\n    name = input("Enter your name: ")\n    print(f"Hello, {name}!")\n    nums = [1, 2, 3, 4, 5]\n    print(f"Sum = {sum(nums)}")\n\nif __name__ == "__main__":\n    main()\n`,
    },
    {
        name: 'JavaScript', key: 'javascript', fileName: 'main.js',
        compileCommand: null, runCommand: 'node main.js',
        dockerImage: 'codeforge-node:latest', version: 'Node.js 20', sortOrder: 2,
        template: `// JavaScript (Node.js)\nconst lines = [];\nprocess.stdin.on('data', d => lines.push(...d.toString().split('\\n')));\nprocess.stdin.on('end', () => {\n  const name = lines[0] || 'World';\n  console.log(\`Hello, \${name}!\`);\n  const nums = [1,2,3,4,5];\n  console.log('Sum =', nums.reduce((a,b)=>a+b,0));\n});\n`,
    },
    {
        name: 'TypeScript', key: 'typescript', fileName: 'main.ts',
        compileCommand: null, runCommand: 'npx ts-node main.ts',
        dockerImage: 'codeforge-node:latest', version: 'TypeScript 5', sortOrder: 3,
        template: `// TypeScript\nconst lines: string[] = [];\nprocess.stdin.on('data', (d: Buffer) => lines.push(...d.toString().split('\\n')));\nprocess.stdin.on('end', () => {\n  const name: string = lines[0]?.trim() || 'World';\n  console.log(\`Hello, \${name}!\`);\n  const nums: number[] = [1,2,3,4,5];\n  const sum: number = nums.reduce((a,b) => a+b, 0);\n  console.log(\`Sum = \${sum}\`);\n});\n`,
    },
    {
        name: 'C', key: 'c', fileName: 'main.c',
        compileCommand: 'gcc main.c -o main -Wall', runCommand: './main',
        dockerImage: 'codeforge-gcc:latest', version: 'GCC 12', sortOrder: 4,
        template: `#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char name[256];\n    printf("Enter your name: ");\n    if (fgets(name, sizeof(name), stdin)) {\n        name[strcspn(name, "\\n")] = 0;\n        printf("Hello, %s!\\n", name);\n    }\n    int nums[] = {1,2,3,4,5};\n    int sum = 0, n = 5;\n    for (int i = 0; i < n; i++) sum += nums[i];\n    printf("Sum = %d\\n", sum);\n    return 0;\n}\n`,
    },
    {
        name: 'C++', key: 'cpp', fileName: 'main.cpp',
        compileCommand: 'g++ main.cpp -o main -std=c++17 -Wall', runCommand: './main',
        dockerImage: 'codeforge-gcc:latest', version: 'G++ 12 (C++17)', sortOrder: 5,
        template: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\n\nint main() {\n    string name;\n    cout << "Enter your name: ";\n    getline(cin, name);\n    cout << "Hello, " << name << "!" << endl;\n    vector<int> nums = {1,2,3,4,5};\n    int sum = accumulate(nums.begin(), nums.end(), 0);\n    cout << "Sum = " << sum << endl;\n    return 0;\n}\n`,
    },
    {
        name: 'Java', key: 'java', fileName: 'Main.java',
        compileCommand: 'javac Main.java', runCommand: 'java Main',
        dockerImage: 'codeforge-java:latest', version: 'Java 21', sortOrder: 6,
        template: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print("Enter your name: ");\n        String name = sc.hasNextLine() ? sc.nextLine() : "World";\n        System.out.println("Hello, " + name + "!");\n        int[] nums = {1,2,3,4,5};\n        int sum = Arrays.stream(nums).sum();\n        System.out.println("Sum = " + sum);\n    }\n}\n`,
    },
    {
        name: 'Go', key: 'go', fileName: 'main.go',
        compileCommand: null, runCommand: 'go run main.go',
        dockerImage: 'codeforge-go:latest', version: 'Go 1.21', sortOrder: 7,
        template: `package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n\t"strings"\n)\n\nfunc main() {\n\treader := bufio.NewReader(os.Stdin)\n\tfmt.Print("Enter your name: ")\n\tname, _ := reader.ReadString('\\n')\n\tname = strings.TrimSpace(name)\n\tif name == "" { name = "World" }\n\tfmt.Printf("Hello, %s!\\n", name)\n\tnums := []int{1,2,3,4,5}\n\tsum := 0\n\tfor _, n := range nums { sum += n }\n\tfmt.Printf("Sum = %d\\n", sum)\n}\n`,
    },
    {
        name: 'Rust', key: 'rust', fileName: 'main.rs',
        compileCommand: 'rustc main.rs -o main', runCommand: './main',
        dockerImage: 'codeforge-rust:latest', version: 'Rust 1.74', sortOrder: 8,
        template: `use std::io::{self, BufRead};\n\nfn main() {\n    let stdin = io::stdin();\n    let mut lines = stdin.lock().lines();\n    print!("Enter your name: ");\n    let name = lines.next().and_then(|l| l.ok()).unwrap_or_else(|| "World".to_string());\n    println!("Hello, {}!", name);\n    let nums = vec![1,2,3,4,5];\n    let sum: i32 = nums.iter().sum();\n    println!("Sum = {}", sum);\n}\n`,
    },
    {
        name: 'C#', key: 'csharp', fileName: 'Program.cs',
        compileCommand: null, runCommand: 'dotnet script Program.cs',
        dockerImage: 'codeforge-dotnet:latest', version: '.NET 8', sortOrder: 9,
        template: `using System;\nusing System.Linq;\n\nConsole.Write("Enter your name: ");\nstring name = Console.ReadLine() ?? "World";\nConsole.WriteLine($"Hello, {name}!");\nint[] nums = {1,2,3,4,5};\nConsole.WriteLine($"Sum = {nums.Sum()}");\n`,
    },
    {
        name: 'PHP', key: 'php', fileName: 'main.php',
        compileCommand: null, runCommand: 'php main.php',
        dockerImage: 'codeforge-php:latest', version: 'PHP 8.2', sortOrder: 10,
        template: `<?php\n$name = trim(fgets(STDIN)) ?: 'World';\necho "Hello, $name!\\n";\n$nums = [1,2,3,4,5];\necho "Sum = " . array_sum($nums) . "\\n";\n`,
    },
    {
        name: 'Ruby', key: 'ruby', fileName: 'main.rb',
        compileCommand: null, runCommand: 'ruby main.rb',
        dockerImage: 'codeforge-ruby:latest', version: 'Ruby 3.2', sortOrder: 11,
        template: `name = gets&.chomp || 'World'\nputs "Hello, #{name}!"\nnums = [1,2,3,4,5]\nputs "Sum = #{nums.sum}"\n`,
    },
    {
        name: 'Kotlin', key: 'kotlin', fileName: 'main.kt',
        compileCommand: 'kotlinc main.kt -include-runtime -d main.jar 2>&1', runCommand: 'java -jar main.jar',
        dockerImage: 'codeforge-kotlin:latest', version: 'Kotlin 1.9', sortOrder: 12,
        template: `fun main() {\n    val name = readLine() ?: "World"\n    println("Hello, $name!")\n    val nums = listOf(1,2,3,4,5)\n    println("Sum = \${nums.sum()}")\n}\n`,
    },
    {
        name: 'Swift', key: 'swift', fileName: 'main.swift',
        compileCommand: 'swiftc main.swift -o main', runCommand: './main',
        dockerImage: 'codeforge-swift:latest', version: 'Swift 5.9', sortOrder: 13,
        template: `import Foundation\nlet name = readLine() ?? "World"\nprint("Hello, \\(name)!")\nlet nums = [1,2,3,4,5]\nprint("Sum = \\(nums.reduce(0, +))")\n`,
    },
    {
        name: 'Bash', key: 'bash', fileName: 'main.sh',
        compileCommand: null, runCommand: 'bash main.sh',
        dockerImage: 'codeforge-bash:latest', version: 'Bash 5.2', sortOrder: 14,
        template: `#!/bin/bash\nread -p "Enter your name: " name\nname=\${name:-World}\necho "Hello, $name!"\nnums=(1 2 3 4 5)\nsum=0\nfor n in "\${nums[@]}"; do ((sum+=n)); done\necho "Sum = $sum"\n`,
    },
];
