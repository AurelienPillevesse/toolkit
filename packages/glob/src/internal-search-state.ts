import * as fs from 'fs'

export class SearchState {
  readonly path: string
  readonly level: number
  readonly dirent?: fs.Dirent

  constructor(path: string, level: number, dirent?: fs.Dirent) {
    this.path = path
    this.level = level
    this.dirent = dirent
  }
}
