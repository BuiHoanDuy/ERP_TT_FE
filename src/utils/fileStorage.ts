import { promises as fs } from "fs";
import path from "path";

export class FileStorage<T> {
  private filePath: string;

  constructor(fileName: string) {
    // Store files in the public/data directory to ensure Next.js can access them
    this.filePath = path.join(process.cwd(), "public", "data", fileName);
    this.ensureDirectoryExists();
  }

  private async ensureDirectoryExists() {
    const dir = path.dirname(this.filePath);
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, JSON.stringify([]));
    }
  }

  async readAll(): Promise<T[]> {
    try {
      const data = await fs.readFile(this.filePath, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      console.error("Error reading file:", error);
      return [];
    }
  }

  async write(data: T[]): Promise<void> {
    try {
      await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error("Error writing file:", error);
      throw error;
    }
  }

  async append(item: T): Promise<void> {
    const data = await this.readAll();
    data.push(item);
    await this.write(data);
  }

  async update(id: string, updatedItem: T): Promise<void> {
    const data = await this.readAll();
    const index = data.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      data[index] = { ...data[index], ...updatedItem };
      await this.write(data);
    }
  }

  async delete(id: string): Promise<void> {
    const data = await this.readAll();
    const filteredData = data.filter((item: any) => item.id !== id);
    await this.write(filteredData);
  }
}
