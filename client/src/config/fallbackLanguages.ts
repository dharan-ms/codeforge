import type { Language } from '../types'

export const FALLBACK_LANGUAGES: Language[] = [
  { id: 'fallback-python', name: 'Python 3', key: 'python', fileName: 'main.py', version: 'Python 3.11', sortOrder: 1, template: 'print("Hello, CodeForge!")\n' },
  { id: 'fallback-javascript', name: 'JavaScript', key: 'javascript', fileName: 'main.js', version: 'Node.js 20', sortOrder: 2, template: 'console.log("Hello, CodeForge!");\n' },
  { id: 'fallback-typescript', name: 'TypeScript', key: 'typescript', fileName: 'main.ts', version: 'TypeScript 5', sortOrder: 3, template: 'console.log("Hello, CodeForge!");\n' },
  { id: 'fallback-c', name: 'C', key: 'c', fileName: 'main.c', version: 'GCC 12', sortOrder: 4, template: '#include <stdio.h>\nint main() {\n  printf("Hello, CodeForge!\\n");\n  return 0;\n}\n' },
  { id: 'fallback-cpp', name: 'C++', key: 'cpp', fileName: 'main.cpp', version: 'G++ 12', sortOrder: 5, template: '#include <iostream>\nint main() {\n  std::cout << "Hello, CodeForge!" << std::endl;\n  return 0;\n}\n' },
  { id: 'fallback-java', name: 'Java', key: 'java', fileName: 'Main.java', version: 'Java 21', sortOrder: 6, template: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, CodeForge!");\n  }\n}\n' },
  { id: 'fallback-go', name: 'Go', key: 'go', fileName: 'main.go', version: 'Go 1.21', sortOrder: 7, template: 'package main\n\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello, CodeForge!")\n}\n' },
  { id: 'fallback-rust', name: 'Rust', key: 'rust', fileName: 'main.rs', version: 'Rust 1.74', sortOrder: 8, template: 'fn main() {\n  println!("Hello, CodeForge!");\n}\n' },
  { id: 'fallback-csharp', name: 'C#', key: 'csharp', fileName: 'Program.cs', version: '.NET 8', sortOrder: 9, template: 'using System;\n\nConsole.WriteLine("Hello, CodeForge!");\n' },
  { id: 'fallback-php', name: 'PHP', key: 'php', fileName: 'main.php', version: 'PHP 8.2', sortOrder: 10, template: '<?php\necho "Hello, CodeForge!\\n";\n' },
  { id: 'fallback-ruby', name: 'Ruby', key: 'ruby', fileName: 'main.rb', version: 'Ruby 3.2', sortOrder: 11, template: 'puts "Hello, CodeForge!"\n' },
  { id: 'fallback-kotlin', name: 'Kotlin', key: 'kotlin', fileName: 'main.kt', version: 'Kotlin 1.9', sortOrder: 12, template: 'fun main() {\n  println("Hello, CodeForge!")\n}\n' },
  { id: 'fallback-swift', name: 'Swift', key: 'swift', fileName: 'main.swift', version: 'Swift 5.9', sortOrder: 13, template: 'print("Hello, CodeForge!")\n' },
  { id: 'fallback-bash', name: 'Bash', key: 'bash', fileName: 'main.sh', version: 'Bash 5.2', sortOrder: 14, template: 'echo "Hello, CodeForge!"\n' },
]
