package boneDepth
{
   import data.PoseData;
   import dressUp.DressUpManager;
   import events.CommonEvent;
   import nudeModel.SkinManager;
   
   public class BoneDepthManager
   {
      
      private var _dressUpManager:DressUpManager;
      
      private var _skinManager:SkinManager;
      
      private var _poseBits:uint;
      
      private var _leftUpUpper:Boolean;
      
      private var _leftDownUpper:Boolean;
      
      private var _rightUpUpper:Boolean;
      
      private var _rightDownUpper:Boolean;
      
      private var _layerName:String;
      
      private var _turnUp:Boolean;
      
      private var _timerMark:int;
      
      public function BoneDepthManager(param1:DressUpManager, param2:SkinManager)
      {
         super();
         this._dressUpManager = param1;
         this._skinManager = param2;
         this._poseBits = 0;
         this._leftUpUpper = false;
         this._leftDownUpper = false;
         this._rightUpUpper = false;
         this._rightDownUpper = false;
         this._layerName = null;
         this._turnUp = false;
         this._timerMark = 0;
      }
      
      public function initDepth(param1:PoseData) : void
      {
         this._poseBits = param1.bits;
         this._leftUpUpper = (this._poseBits & 8) > 0 ? true : false;
         this._leftDownUpper = (this._poseBits & 4) > 0 ? true : false;
         this._rightUpUpper = (this._poseBits & 2) > 0 ? true : false;
         this._rightDownUpper = (this._poseBits & 1) > 0 ? true : false;
         this._skinManager.initArm(this._leftUpUpper,this._leftDownUpper,this._rightUpUpper,this._rightDownUpper);
         this._dressUpManager.updateLayerDepth();
      }
      
      public function getDepthBits() : uint
      {
         var _loc1_:uint = 0;
         if(this._leftUpUpper)
         {
            _loc1_ += 8;
         }
         if(this._leftDownUpper)
         {
            _loc1_ += 4;
         }
         if(this._rightUpUpper)
         {
            _loc1_ += 2;
         }
         if(this._rightDownUpper)
         {
            _loc1_ += 1;
         }
         return _loc1_;
      }
      
      public function getDepthBitsStr() : String
      {
         var _loc1_:uint = this.getDepthBits();
         return _loc1_.toString(16);
      }
      
      private function __changePoseDepth(param1:CommonEvent) : void
      {
         if(this._layerName)
         {
            this._skinManager.changeArmDepth(this._layerName,this._turnUp);
            this._dressUpManager.updateLayerDepth();
            if(this._layerName == SkinManager.ARM_LEFT_UP_LAYER)
            {
               this._leftUpUpper = this._turnUp;
               this._leftDownUpper = this._turnUp;
            }
            else if(this._layerName == SkinManager.ARM_LEFT_DOWN_LAYER)
            {
               this._leftDownUpper = this._turnUp;
            }
            else if(this._layerName == SkinManager.ARM_RIGHT_UP_LAYER)
            {
               this._rightUpUpper = this._turnUp;
               this._rightDownUpper = this._turnUp;
            }
            else if(this._layerName == SkinManager.ARM_RIGHT_DOWN_LAYER)
            {
               this._rightDownUpper = this._turnUp;
            }
            this._layerName = null;
         }
      }
   }
}

