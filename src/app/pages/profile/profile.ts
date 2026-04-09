import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { AuthService } from '@fabsolution-fe/app/core/services/auth.service';
import { Router } from '@angular/router';

import { TextInput } from '@fabsolution-fe/app/@egret/custom/text-input/text-input';
import { NumberInput } from '@fabsolution-fe/app/@egret/custom/number-input/number-input';
import { SelectInput } from '@fabsolution-fe/app/@egret/custom/select-input/select-input';
import { TextAreaInput } from '@fabsolution-fe/app/@egret/custom/textarea-input/textarea-input';
import { FileInput } from '@fabsolution-fe/app/@egret/custom/file-input/file-input';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TextInput, NumberInput, SelectInput, TextAreaInput, FileInput],
    templateUrl: './profile.html'
})
export class Profile implements OnInit {
    profileForm: FormGroup;
    isLoading = false;
    isSaving = false;
    user: any = null;
    message = '';
    error = '';

    constructor(
        private fb: FormBuilder,
        private userService: UserService,
        private authService: AuthService,
        private router: Router,
        private cd: ChangeDetectorRef
    ) {
        this.profileForm = this.fb.group({
            username: [{ value: '' }],
            email: [{ value: '', disabled: true }],
            full_name: [''],
            phone: [''],
            bio: [''],
            age: [25], // Test NumberInput
            gender: ['male'], // Test SelectInput
            // resume: [null] // Test FileInput
        });
    }

    genders = [
        { id: 'male', name: 'Male' },
        { id: 'female', name: 'Female' },
        { id: 'other', name: 'Other' }
    ];

    ngOnInit(): void {
        this.fetchProfile();
    }

    fetchProfile() {
        this.isLoading = true;
        this.userService.getProfile().subscribe({
            next: (res) => {
                this.isLoading = false;
                if (res.data && res.data.user) {
                    this.user = res.data.user;
                    this.profileForm.patchValue(this.user);
                    localStorage.setItem('fab_user', JSON.stringify(this.user));
                }
                this.cd.detectChanges();
            },
            error: (err) => {
                this.isLoading = false;
                console.error(err);
                if (err.status === 401) {
                    this.router.navigate(['/auth/login']);
                }
                this.cd.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.profileForm.invalid) return;

        this.isSaving = true;
        this.message = '';
        this.error = '';

        this.userService.updateProfile(this.profileForm.value).subscribe({
            next: (res) => {
                this.isSaving = false;
                this.message = 'Profile updated successfully!';
                // Update local user object
                this.user = { ...this.user, ...this.profileForm.value };
                localStorage.setItem('fab_user', JSON.stringify(this.user));
            },
            error: (err) => {
                this.isSaving = false;
                this.error = 'Failed to update profile.';
                console.error(err);
            }
        });
    }

    onFileSelected(event: any) {
        const file: File = event.target.files[0];
        if (file) {
            this.isSaving = true;
            this.userService.uploadAvatar(file).subscribe({
                next: (res) => {
                    this.isSaving = false;
                    if (res.data && res.data.url) {
                        this.user.profile_picture = res.data.url;
                        this.message = 'Avatar updated!';
                        localStorage.setItem('fab_user', JSON.stringify(this.user));
                    }
                    this.cd.detectChanges();
                },
                error: (err) => {
                    this.isSaving = false;
                    this.error = 'Failed to upload avatar.';
                    console.error(err);
                    this.cd.detectChanges();
                }
            });
        }
    }
}
