import { Component, Input, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { File } from 'src/app/models/file.model';
import { SetStartupVideo } from 'src/app/models/set-startup-video-for-device.model';
import { DevicesService } from 'src/app/services/devices.service';
import { PlaylistService } from 'src/app/services/playlist.service';

@Component({
  selector: 'app-files-list',
  templateUrl: './files-list.component.html',
  styleUrls: ['./files-list.component.css']
})
export class FilesListComponent implements OnInit {
  files: File[] = [];
  loading: boolean = true;
  bucket: string = "";
  prefix: string = "";
  device: string = "";

  constructor(
    private dialogService: DynamicDialogConfig,
    private ref: DynamicDialogRef,
    private playlistService: PlaylistService) { }

  ngOnInit(): void {
    this.bucket = this.dialogService.data.bucket;
    this.prefix = this.dialogService.data.prefix;
    this.device = this.dialogService.data.device;

    this.playlistService
      .getObjects(this.bucket, this.prefix)
      .subscribe({
        next: videos => {
          let curFiles: File[] = []
          videos.forEach((element:string)  => {
            let newFile: File = {
              name: element
            };
            curFiles.push(newFile);
            this.files = curFiles;
          });
          this.loading = false;
        },
        error: err => {
          console.log(err);
        }
      });
  }

  setStartupVideo(fileName: string) {
    let model: SetStartupVideo = {
      device: this.device,
      video: fileName,
    };
    console.log("SetStartupVideo", model);
    this.playlistService.setStartVideoForDevice(model)
      .subscribe({
        next: result => {
          this.ref.close(true);
        },
        error: err => {
          console.log(err);
          if (err.status === 409) this.ref.close({ error: err.error.message });
        }
      })
  }

  filter(table: Table, text: any): void {
    table.filterGlobal(text.value, 'contains');
  }
}
